<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

class MensagensService
{
    private const POR_PAGINA = 50;

    public function conversas(int $usuario, int $pagina): array
    {
        $mensagens = DB::table('tbmensagemdireta as m')->whereColumn('m.codConversa', 'c.codConversa');
        $ultima = (clone $mensagens)->orderByDesc('m.codMensagem')->limit(1);
        $conversas = $this->metadados($usuario)
            ->selectSub((clone $ultima)->select('m.texto'), 'ultimaMensagem')
            ->selectSub((clone $ultima)->select('m.lado'), 'ultimoLado')
            ->selectSub((clone $ultima)->select('m.enviadaEm'), 'ultimaEnviadaEm')
            ->selectSub((clone $mensagens)->selectRaw('COUNT(*)')
                ->whereRaw("((c.codUsuarioA = ? AND m.lado = 'B' AND m.codMensagem > c.ultimaLidaA)
                    OR (c.codUsuarioB = ? AND m.lado = 'A' AND m.codMensagem > c.ultimaLidaB))", [$usuario, $usuario]), 'naoLidas')
            ->orderByDesc('c.atualizadaEm')->orderByDesc('c.codConversa')
            ->offset(($pagina - 1) * self::POR_PAGINA)->limit(self::POR_PAGINA + 1)->get();

        return [
            'conversas' => $conversas->take(self::POR_PAGINA)->map(fn ($conversa) => $this->dtoConversa($conversa, $usuario) + [
                'naoLidas' => (int) $conversa->naoLidas,
                'ultimaMensagem' => $conversa->ultimaMensagem,
                'ultimaEPropria' => $conversa->ultimoLado === $this->lado($conversa, $usuario),
                'ultimaEnviadaEm' => $conversa->ultimaEnviadaEm ? $this->data($conversa->ultimaEnviadaEm) : null,
            ])->values(),
            'temMais' => $conversas->count() > self::POR_PAGINA,
            'pareamento' => DB::table('tbfilaconversadireta')->where('codUsuario', $usuario)->value('tema'),
        ];
    }

    public function parear(int $usuario, string $tema, bool $anonima): ?int
    {
        return DB::transaction(function () use ($usuario, $tema, $anonima) {
            $this->travarFila();

            $fila = DB::table('tbfilaconversadireta as f')
                ->join('tbusuario as u', 'u.codUsuario', '=', 'f.codUsuario')
                ->where('f.tema', $tema)->where('f.codUsuario', '!=', $usuario)
                ->where('u.statusUsuario', 'ativa')
                ->whereNotExists(function (Builder $q) use ($usuario) {
                    $q->selectRaw('1')->from('tbcomunidadebloqueio as b')
                        ->where(function (Builder $ida) use ($usuario) {
                            $ida->where('b.codUsuario', $usuario)->whereColumn('b.codUsuarioBloqueado', 'f.codUsuario');
                        })
                        ->orWhere(function (Builder $volta) use ($usuario) {
                            $volta->where('b.codUsuarioBloqueado', $usuario)->whereColumn('b.codUsuario', 'f.codUsuario');
                        });
                })
                ->whereNotExists(function (Builder $q) use ($usuario, $tema) {
                    $q->selectRaw('1')->from('tbconversadireta as anterior')->where('anterior.tema', $tema)
                        ->where(function (Builder $par) use ($usuario) {
                            $par->where(function (Builder $a) use ($usuario) {
                                $a->where('anterior.codUsuarioA', $usuario)->whereColumn('anterior.codUsuarioB', 'f.codUsuario');
                            })->orWhere(function (Builder $b) use ($usuario) {
                                $b->where('anterior.codUsuarioB', $usuario)->whereColumn('anterior.codUsuarioA', 'f.codUsuario');
                            });
                        });
                })
                ->orderBy('f.solicitadaEm')->orderBy('f.codUsuario')
                ->first(['f.codUsuario', 'f.anonima']);

            if (! $fila) {
                $existente = DB::table('tbfilaconversadireta')->where('codUsuario', $usuario)->first();
                DB::table('tbfilaconversadireta')->updateOrInsert(['codUsuario' => $usuario], [
                    'tema' => $tema,
                    'anonima' => $anonima,
                    'solicitadaEm' => $existente?->tema === $tema ? $existente->solicitadaEm : now('UTC'),
                ]);

                return null;
            }

            $outro = (int) $fila->codUsuario;
            $souA = $usuario < $outro;
            $agora = now('UTC');
            $conversa = DB::table('tbconversadireta')->insertGetId([
                'codUsuarioA' => min($usuario, $outro),
                'codUsuarioB' => max($usuario, $outro),
                'tema' => $tema,
                'anonimaA' => $souA ? $anonima : (bool) $fila->anonima,
                'anonimaB' => $souA ? (bool) $fila->anonima : $anonima,
                'criadaEm' => $agora,
                'atualizadaEm' => $agora,
            ], 'codConversa');
            DB::table('tbfilaconversadireta')->whereIn('codUsuario', [$usuario, $outro])->delete();

            return (int) $conversa;
        }, 3);
    }

    public function cancelarPareamento(int $usuario): void
    {
        DB::transaction(function () use ($usuario) {
            $this->travarFila();
            DB::table('tbfilaconversadireta')->where('codUsuario', $usuario)->delete();
        }, 3);
    }

    public function historico(int $usuario, int $id, ?int $antes, ?int $depois): array
    {
        $conversa = $this->metadados($usuario)->where('c.codConversa', $id)->first();
        abort_unless($conversa, 404, 'Conversa não encontrada.');
        $mensagens = DB::table('tbmensagemdireta')->where('codConversa', $id)
            ->when($antes, fn (Builder $q) => $q->where('codMensagem', '<', $antes))
            ->when($depois, fn (Builder $q) => $q->where('codMensagem', '>', $depois))
            ->orderBy('codMensagem', $depois ? 'asc' : 'desc')->limit(self::POR_PAGINA + 1)->get();
        $pagina = $mensagens->take(self::POR_PAGINA);
        $lado = $this->lado($conversa, $usuario);
        $leituraDoPar = $lado === 'A' ? $conversa->ultimaLidaB : $conversa->ultimaLidaA;

        return [
            'conversa' => $this->dtoConversa($conversa, $usuario) + [
                'lidaPeloParAte' => $this->podeEnviar($conversa) ? (int) $leituraDoPar : 0,
            ],
            'mensagens' => ($depois ? $pagina : $pagina->reverse())
                ->map(fn ($m) => $this->dtoMensagem($m, $lado))->values(),
            'temMais' => $mensagens->count() > self::POR_PAGINA,
        ];
    }

    public function enviar(int $usuario, int $id, string $texto, string $chave): array
    {
        return DB::transaction(function () use ($usuario, $id, $texto, $chave) {
            $this->conversaTrancada($usuario, $id);
            $conversa = $this->metadados($usuario)->where('c.codConversa', $id)->first();
            abort_unless($this->podeEnviar($conversa), 403, 'Envio indisponível nesta conversa.');
            $lado = $this->lado($conversa, $usuario);

            $existente = DB::table('tbmensagemdireta')->where([
                'codConversa' => $id, 'lado' => $lado, 'chaveCliente' => $chave,
            ])->first();
            if ($existente) {
                abort_if($existente->texto !== $texto, 409, 'Esta chave já foi usada para outra mensagem.');

                return $this->dtoMensagem($existente, $lado);
            }

            $dados = [
                'codConversa' => $id,
                'lado' => $lado,
                'chaveCliente' => $chave,
                'texto' => $texto,
                'enviadaEm' => now('UTC'),
            ];
            $dados['codMensagem'] = DB::table('tbmensagemdireta')->insertGetId($dados, 'codMensagem');
            DB::table('tbconversadireta')->where('codConversa', $id)->update(['atualizadaEm' => $dados['enviadaEm']]);

            return $this->dtoMensagem((object) $dados, $lado);
        }, 3);
    }

    public function marcarLida(int $usuario, int $id, int $ate): void
    {
        $conversa = $this->participantes($usuario)->where('c.codConversa', $id)->first();
        abort_unless($conversa, 404, 'Conversa não encontrada.');
        abort_unless(DB::table('tbmensagemdireta')->where('codConversa', $id)->where('codMensagem', $ate)->exists(),
            422, 'A mensagem está fora desta conversa.');

        $coluna = 'ultimaLida'.$this->lado($conversa, $usuario);
        DB::table('tbconversadireta')->where('codConversa', $id)->where($coluna, '<', $ate)->update([$coluna => $ate]);
    }

    public function bloquear(int $usuario, int $id): void
    {
        DB::transaction(function () use ($usuario, $id) {
            $this->travarFila();
            $conversa = $this->conversaTrancada($usuario, $id);
            $detalhes = $this->metadados($usuario)->where('c.codConversa', $id)->first();
            $outro = $this->lado($conversa, $usuario) === 'A' ? $conversa->codUsuarioB : $conversa->codUsuarioA;
            DB::table('tbcomunidadebloqueio')->insertOrIgnore([
                'codUsuario' => $usuario,
                'codUsuarioBloqueado' => $outro,
                'nomeExibicao' => $this->dtoConversa($detalhes, $usuario)['nome'],
                'dataBloqueio' => now('UTC'),
            ]);
        }, 3);
    }

    private function participantes(int $usuario): Builder
    {
        return DB::table('tbconversadireta as c')->where(function (Builder $q) use ($usuario) {
            $q->where('c.codUsuarioA', $usuario)->orWhere('c.codUsuarioB', $usuario);
        });
    }

    private function metadados(int $usuario): Builder
    {
        return $this->participantes($usuario)
            ->join('tbusuario as a', 'a.codUsuario', '=', 'c.codUsuarioA')
            ->join('tbusuario as b', 'b.codUsuario', '=', 'c.codUsuarioB')
            ->select('c.*', 'a.nomeUsuario as nomeA', 'b.nomeUsuario as nomeB', 'a.apelidoUsuario as apelidoA',
                'b.apelidoUsuario as apelidoB', 'a.statusUsuario as statusA', 'b.statusUsuario as statusB')
            ->selectRaw('EXISTS (
                SELECT 1 FROM tbcomunidadebloqueio bl
                WHERE (bl.codUsuario = c.codUsuarioA AND bl.codUsuarioBloqueado = c.codUsuarioB)
                   OR (bl.codUsuario = c.codUsuarioB AND bl.codUsuarioBloqueado = c.codUsuarioA)
            ) AS bloqueada');
    }

    private function conversaTrancada(int $usuario, int $id): object
    {
        $conversa = $this->participantes($usuario)->where('c.codConversa', $id)->lockForUpdate()->first();
        abort_unless($conversa, 404, 'Conversa não encontrada.');

        return $conversa;
    }

    private function travarFila(): void
    {
        // Um bloqueio curto e comum evita que duas requisições consumam o mesmo pedido.
        DB::table('tbtemaconversadireta')->where('tema', 'duvidas')->lockForUpdate()->first();
    }

    private function lado(object $conversa, int $usuario): string
    {
        return (int) $conversa->codUsuarioA === $usuario ? 'A' : 'B';
    }

    private function podeEnviar(object $conversa): bool
    {
        return ! $conversa->bloqueada && $conversa->statusA === 'ativa' && $conversa->statusB === 'ativa';
    }

    private function dtoConversa(object $conversa, int $usuario): array
    {
        $lado = $this->lado($conversa, $usuario);
        $par = $lado === 'A' ? 'B' : 'A';
        $anonima = (bool) $conversa->{'anonima'.$par};
        $nome = 'Anônima';
        if (! $anonima) {
            // Mostra o apelido escolhido ou o primeiro nome. Nunca retorna o ID do par.
            $primeiroNome = preg_split('/\s+/u', trim($conversa->{'nome'.$par}), 2)[0];
            $nome = $conversa->{'apelido'.$par} ?: $primeiroNome ?: 'Usuária';
        }

        return [
            'id' => (int) $conversa->codConversa,
            'tema' => $conversa->tema,
            'nome' => $nome,
            'anonima' => $anonima,
            'souAnonima' => (bool) $conversa->{'anonima'.$lado},
            'podeEnviar' => $this->podeEnviar($conversa),
        ];
    }

    private function dtoMensagem(object $mensagem, string $lado): array
    {
        return [
            'id' => (int) $mensagem->codMensagem,
            'texto' => $mensagem->texto,
            'propria' => $mensagem->lado === $lado,
            'enviadaEm' => $this->data($mensagem->enviadaEm),
        ];
    }

    private function data(mixed $valor): string
    {
        return CarbonImmutable::parse($valor, 'UTC')->toIso8601String();
    }
}
