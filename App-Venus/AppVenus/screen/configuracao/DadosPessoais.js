import { mostrarAviso } from '../utils/mostrarAviso';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS, FONT, ScreenHeader, Section, useConfigFonts } from './ConfigUI';
import api from '../../api/api';
import { useAuth, useUsuarioExibicao } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import SenhaMatchHint, { estadoConfirmacao, corBordaConfirmacao } from '../themes/SenhaMatchHint';

function Field({ label, colors, borderColor, senha, ...inputProps }) {
  // campos de senha ganham o "olho" para mostrar/ocultar o que foi digitado
  const [visivel, setVisivel] = useState(false);
  return (
    <View style={[styles.field, { backgroundColor: colors.card, borderColor: borderColor || colors.border }]}>
      <ScaledText style={[styles.fieldLabel, { color: colors.wine }]}>{label}</ScaledText>
      <View style={styles.fieldRow}>
        <ScaledTextInput
          style={[styles.fieldInput, styles.fieldInputFlex, { color: colors.text, backgroundColor: colors.input }]}
          placeholderTextColor="#B9A0A8"
          selectionColor={COLORS.wine}
          {...inputProps}
          secureTextEntry={senha ? !visivel : inputProps.secureTextEntry}
          autoCapitalize={senha ? 'none' : inputProps.autoCapitalize}
          autoCorrect={senha ? false : inputProps.autoCorrect}
        />
        {senha ? (
          <TouchableOpacity
            onPress={() => setVisivel((v) => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={visivel ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Ionicons name={visivel ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.muted} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const TEXTS = {
  'pt-BR': {
    dados: 'Dados pessoais',
    senha: 'Alterar senha',
    email: 'E-mail',
    emailPlaceholder: 'exemplo@email.com',
    nascimento: 'Data de nascimento',
    hint: 'Usamos isso só pra te mostrar conteúdo adequado pra sua idade — nunca é exibido publicamente.',
    senhaAtual: 'Senha atual',
    senhaAtualPlaceholder: 'Digite a senha atual',
    novaSenha: 'Nova senha',
    novaSenhaPlaceholder: 'Mínimo de 8 caracteres',
    confirmar: 'Confirmar nova senha',
    confirmarPlaceholder: 'Repita a nova senha',
    esqueci: 'Esqueci minha senha atual',
    salvar: 'Salvar alterações',
    salvando: 'Salvando...',
  },
  es: {
    dados: 'Datos personales',
    senha: 'Cambiar contraseña',
    email: 'Correo electrónico',
    emailPlaceholder: 'ejemplo@email.com',
    nascimento: 'Fecha de nacimiento',
    hint: 'Lo usamos solo para mostrarte contenido adecuado a tu edad; nunca se muestra públicamente.',
    senhaAtual: 'Contraseña actual',
    senhaAtualPlaceholder: 'Escribe tu contraseña actual',
    novaSenha: 'Nueva contraseña',
    novaSenhaPlaceholder: 'Mínimo 8 caracteres',
    confirmar: 'Confirmar nueva contraseña',
    confirmarPlaceholder: 'Repite la nueva contraseña',
    esqueci: 'Olvidé mi contraseña actual',
    salvar: 'Guardar cambios',
    salvando: 'Guardando...',
  },
  en: {
    dados: 'Personal details',
    senha: 'Change password',
    email: 'Email',
    emailPlaceholder: 'example@email.com',
    nascimento: 'Date of birth',
    hint: 'We use this only to show age-appropriate content — it is never shown publicly.',
    senhaAtual: 'Current password',
    senhaAtualPlaceholder: 'Enter your current password',
    novaSenha: 'New password',
    novaSenhaPlaceholder: 'Minimum 8 characters',
    confirmar: 'Confirm new password',
    confirmarPlaceholder: 'Repeat the new password',
    esqueci: 'I forgot my current password',
    salvar: 'Save changes',
    salvando: 'Saving...',
  },
};

// "2006-04-12" (ou "2006-04-12T00:00:00.000000Z") -> "12/04/2006"
function isoParaBr(valor) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor || '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (valor || '');
}

// máscara DD/MM/AAAA enquanto digita
function mascaraData(texto) {
  const n = texto.replace(/\D/g, '').slice(0, 8);
  if (n.length > 4) return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
  if (n.length > 2) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return n;
}

function mensagemErroSalvar(error) {
  const erros = error.response?.data?.errors;
  if (erros && typeof erros === 'object') {
    const detalhes = Object.entries(erros)
      .flatMap(([campo, mensagens]) =>
        (Array.isArray(mensagens) ? mensagens : [mensagens])
          .filter((mensagem) => typeof mensagem === 'string')
          .map((mensagem) => `${campo}: ${mensagem}`)
      )
      .join('\n');
    if (detalhes) return detalhes;
  }

  return error.response?.data?.message || error.message || 'Não foi possível salvar as alterações.';
}

export default function DadosPessoais({ navigation, onVoltar }) {
  const fontsLoaded = useConfigFonts();
  const { updateUser, signOut } = useAuth();
  const user = useUsuarioExibicao();
  const { colors, preferences } = usePreferences();
  const strings = TEXTS[preferences?.idiomaUsuario || 'pt-BR'] || TEXTS['pt-BR'];

  const [email, setEmail] = useState(user?.emailUsuario || '');
  const [nascimento, setNascimento] = useState(isoParaBr(user?.dataNascimentoUsuario));
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    if (salvando) return;
    const id = user?.codUsuario ?? user?.id;
    if (!id) return mostrarAviso('Sessão necessária', 'Entre na sua conta novamente.');
    setSalvando(true);
    try {
      const trocandoSenha = !!(novaSenha || confirmarSenha || senhaAtual);
      if (trocandoSenha && !senhaAtual) {
        mostrarAviso('Confira a senha', 'Informe a senha atual para trocar de senha.');
        return;
      }
      if (trocandoSenha && novaSenha.length < 8) {
        mostrarAviso('Confira a senha', 'A nova senha precisa ter pelo menos 8 caracteres.');
        return;
      }
      if (trocandoSenha && novaSenha !== confirmarSenha) {
        mostrarAviso('As senhas não coincidem', 'Digite a mesma nova senha nos dois campos.');
        return;
      }
      if (trocandoSenha && novaSenha === senhaAtual) {
        mostrarAviso('Nova senha igual à atual', 'Escolha uma senha diferente da senha atual.');
        return;
      }
      const dataNormalizada = /^\d{4}-\d{2}-\d{2}$/.test(nascimento) ? nascimento : (() => {
        const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(nascimento);
        return m ? `${m[3]}-${m[2]}-${m[1]}` : nascimento;
      })();
      const dataDigitada = new Date(`${dataNormalizada}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dataNormalizada) || Number.isNaN(dataDigitada.getTime()) || dataDigitada.toISOString().slice(0, 10) !== dataNormalizada || dataNormalizada > new Date().toISOString().slice(0, 10)) {
        mostrarAviso('Data inválida', 'Informe uma data de nascimento válida, que não esteja no futuro.');
        return;
      }
      const dadosAtualizacao = {
        emailUsuario: email.trim().toLowerCase(),
        dataNascimentoUsuario: dataNormalizada,
      };
      if (trocandoSenha) {
        dadosAtualizacao.senhaAtual = senhaAtual;
        dadosAtualizacao.senhaUsuario = novaSenha;
        dadosAtualizacao.senhaUsuario_confirmation = confirmarSenha;
      }
      // O servidor confere a senha atual e persiste os dados na mesma operação.
      const { data } = await api.put(`/usuario/${id}/dados-pessoais`, dadosAtualizacao);
      setSenhaAtual(''); setNovaSenha(''); setConfirmarSenha('');
      if (data.exigeNovoLogin) {
        await signOut({ revoke: false, nextRoute: 'Login' });
        mostrarAviso('Senha alterada', 'As alterações foram salvas. Entre novamente com a nova senha.');
        return;
      }
      if (!data.usuario) throw new Error('A API não retornou os dados atualizados.');
      await updateUser(data.usuario);
      mostrarAviso('Pronto', 'As alterações foram salvas.');
    } catch (error) {
      mostrarAviso('Não foi possível salvar', mensagemErroSalvar(error));
    }
    finally { setSalvando(false); }
  };

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Dados pessoais e senha" onBack={onVoltar || (() => navigation?.goBack())} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Section title={strings.dados} style={styles.dadosSection}>
          <Field
            colors={colors}
            label={strings.email}
            value={email}
            onChangeText={setEmail}
            placeholder={strings.emailPlaceholder}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            colors={colors}
            label={strings.nascimento}
            value={nascimento}
            onChangeText={(t) => setNascimento(mascaraData(t))}
            placeholder="DD/MM/AAAA"
            maxLength={10}
            keyboardType="numeric"
          />

          <ScaledText style={[styles.hint, { color: colors.muted }]}>
            {strings.hint}
          </ScaledText>
          <View style={styles.divider} />
        </Section>

        <Section title={strings.senha} style={styles.senhaSection}>
          <Field
            colors={colors}
            label={strings.senhaAtual}
            value={senhaAtual}
            onChangeText={setSenhaAtual}
            placeholder={strings.senhaAtualPlaceholder}
            senha
          />
          <Field
            colors={colors}
            label={strings.novaSenha}
            value={novaSenha}
            onChangeText={setNovaSenha}
            placeholder={strings.novaSenhaPlaceholder}
            senha
          />
          <Field
            colors={colors}
            label={strings.confirmar}
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            placeholder={strings.confirmarPlaceholder}
            senha
            borderColor={corBordaConfirmacao(estadoConfirmacao(novaSenha, confirmarSenha), colors.border)}
          />
          <SenhaMatchHint senha={novaSenha} confirmacao={confirmarSenha} />

          <TouchableOpacity
            style={styles.forgotButton}
            activeOpacity={0.7}
            onPress={() => navigation?.navigate('EsqueciSenha')}
          >
            <ScaledText style={styles.forgotText}>{strings.esqueci}</ScaledText>
          </TouchableOpacity>
        </Section>

        <TouchableOpacity
          style={styles.saveButton}
          activeOpacity={0.85}
          onPress={salvar}
          disabled={salvando}
          accessibilityRole="button"
          accessibilityLabel={strings.salvar}
        >
          <ScaledText style={styles.saveText}>{salvando ? strings.salvando : strings.salvar}</ScaledText>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 40,
  },
  dadosSection: {
    marginBottom: 14,
  },
  senhaSection: {
    marginBottom: 6,
  },

  /* Campos */
  field: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    paddingTop: 9,
    paddingBottom: 8,
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 10,
    fontFamily: FONT.extrabold,
    color: COLORS.wine,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldInputFlex: {
    flex: 1,
    marginRight: 8,
  },
  fieldInput: {
    fontSize: 15,
    fontFamily: FONT.regular,
    color: COLORS.ink,
    paddingVertical: 2,
    paddingHorizontal: 0,
    outlineStyle: 'none',
  },
  hint: {
    fontSize: 10,
    lineHeight: 15,
    fontFamily: FONT.regular,
    color: COLORS.muted,
    paddingHorizontal: 15,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 12,
  },

  /* Esqueci a senha / salvar */
  forgotButton: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  forgotText: {
    fontSize: 11,
    fontFamily: FONT.semibold,
    color: COLORS.wine,
    textDecorationLine: 'underline',
  },
  saveButton: {
    backgroundColor: COLORS.wine,
    borderRadius: 22,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: {
    fontSize: 14,
    fontFamily: FONT.bold,
    color: COLORS.white,
  },
});
