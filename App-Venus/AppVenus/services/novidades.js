import AsyncStorage from '@react-native-async-storage/async-storage';
import { mostrarNotificacaoNoApp } from './notificacaoNoApp';

/**
 * "Campanhas e conteúdos novos": compara o que a Home carregou com o que a pessoa já viu
 * e, se a preferência estiver ligada, avisa DENTRO do app (banner + som) quando surgir algo novo.
 *
 * - Na primeira vez só memoriza o que já existe (não avisa de tudo que já estava publicado).
 * - Com a preferência desligada, continua memorizando, para não despejar avisos antigos ao ligar.
 */
const TEXTOS = {
  'pt-BR': {
    campanhaTitulo: 'Nova campanha',
    conteudoTitulo: 'Conteúdo novo',
    varios: (n) => `${n} novidades no Vênus`,
    variosMsg: 'Tem campanhas e conteúdos novos esperando por você.',
  },
  es: {
    campanhaTitulo: 'Nueva campaña',
    conteudoTitulo: 'Contenido nuevo',
    varios: (n) => `${n} novedades en Vênus`,
    variosMsg: 'Hay campañas y contenidos nuevos esperándote.',
  },
  en: {
    campanhaTitulo: 'New campaign',
    conteudoTitulo: 'New content',
    varios: (n) => `${n} new things on Vênus`,
    variosMsg: 'There are new campaigns and content waiting for you.',
  },
};

const chave = (dono) => `venus_novidades_vistas_${dono}`;
const ids = (lista) => (lista || []).map((i) => String(i.id)).filter((id) => id && id !== 'undefined');

export async function avisarNovidades({ dono = 'guest', idioma = 'pt-BR', ativo, campanhas = [], conteudos = [] }) {
  try {
    const idsCampanhas = ids(campanhas);
    const idsConteudos = ids(conteudos);
    if (!idsCampanhas.length && !idsConteudos.length) return;

    const bruto = await AsyncStorage.getItem(chave(dono));
    const vistos = bruto ? JSON.parse(bruto) : null;
    const novoRegistro = {
      campanhas: Array.from(new Set([...(vistos?.campanhas || []), ...idsCampanhas])),
      conteudos: Array.from(new Set([...(vistos?.conteudos || []), ...idsConteudos])),
    };
    await AsyncStorage.setItem(chave(dono), JSON.stringify(novoRegistro));

    if (!vistos || !ativo) return; // primeira vez, ou preferência desligada

    const novasCampanhas = campanhas.filter((c) => !vistos.campanhas.includes(String(c.id)));
    const novosConteudos = conteudos.filter((c) => !vistos.conteudos.includes(String(c.id)));
    const total = novasCampanhas.length + novosConteudos.length;
    if (!total) return;

    const t = TEXTOS[idioma] || TEXTOS['pt-BR'];
    if (total === 1) {
      const campanha = novasCampanhas[0];
      const item = campanha || novosConteudos[0];
      mostrarNotificacaoNoApp({
        titulo: campanha ? t.campanhaTitulo : t.conteudoTitulo,
        mensagem: item.titulo || '',
      });
    } else {
      mostrarNotificacaoNoApp({ titulo: t.varios(total), mensagem: t.variosMsg });
    }
  } catch (e) { /* aviso é um extra: nunca derruba a Home */ }
}
