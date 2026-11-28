
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { useModalConfirmacao } from '../themes/ModalConfirmacao';
import { COLORS, FONT, ScreenHeader, useConfigFonts } from './ConfigUI';
import api from '../../api/api';

const MIN_MENSAGEM = 10;
const MAX_MENSAGEM = 1000;

const ASSUNTOS = [
  ['duvida', 'help-circle-outline'],
  ['problema', 'bug-outline'],
  ['sugestao', 'bulb-outline'],
  ['privacidade', 'lock-closed-outline'],
  ['outro', 'chatbubble-ellipses-outline'],
];

const TEXTS = {
  'pt-BR': {
    title: 'Fale conosco',
    intro: 'Conte pra equipe do Vênus como podemos te ajudar. A gente responderá pelo e-mail informado.',
    assunto: 'Assunto',
    assuntos: {
      duvida: 'Dúvida',
      problema: 'Problema no app',
      sugestao: 'Sugestão',
      privacidade: 'Privacidade e dados',
      outro: 'Outro',
    },
    email: 'Seu e-mail para resposta',
    emailPlaceholder: 'exemplo@email.com',
    mensagem: 'Mensagem',
    mensagemPlaceholder: 'Escreva aqui a sua mensagem…',
    enviar: 'Enviar mensagem',
    enviando: 'Enviando...',
    sucessoTitulo: 'Mensagem enviada!',
    sucesso: 'Sua mensagem foi registrada. A equipe do Vênus poderá consultá-la pelo painel administrativo.',
    urgenteTitulo: 'É urgente?',
    urgenteTexto: 'Esta página não é para emergências. Ligue 192 (SAMU), 188 (CVV) ou 180 (violência contra a mulher).',
    faltaMensagemTitulo: 'Escreva a mensagem',
    faltaMensagem: `Conte um pouco mais (pelo menos ${MIN_MENSAGEM} caracteres) para a equipe conseguir te ajudar.`,
    emailInvalidoTitulo: 'Confira o e-mail',
    emailInvalido: 'Informe um e-mail válido para a equipe poder te responder.',
    erroTitulo: 'Não foi possível enviar',
    erro: 'Ocorreu um problema ao salvar sua mensagem. Tente novamente.',
    ok: 'OK',
  },

  es: {
    title: 'Contáctanos',
    intro: 'Cuéntale al equipo de Vênus cómo podemos ayudarte. Responderemos al correo indicado.',
    assunto: 'Asunto',
    assuntos: {
      duvida: 'Duda',
      problema: 'Problema en la app',
      sugestao: 'Sugerencia',
      privacidade: 'Privacidad y datos',
      outro: 'Otro',
    },
    email: 'Tu correo para la respuesta',
    emailPlaceholder: 'ejemplo@email.com',
    mensagem: 'Mensaje',
    mensagemPlaceholder: 'Escribe aquí tu mensaje…',
    enviar: 'Enviar mensaje',
    enviando: 'Enviando...',
    sucessoTitulo: '¡Mensaje enviado!',
    sucesso: 'Tu mensaje ha sido registrado. El equipo de Vênus podrá consultarlo en el panel administrativo.',
    urgenteTitulo: '¿Es urgente?',
    urgenteTexto: 'Esta página no es para emergencias. Llama al 192 (SAMU), 188 (CVV) o 180 (violencia contra la mujer).',
    faltaMensagemTitulo: 'Escribe el mensaje',
    faltaMensagem: `Cuéntanos un poco más (al menos ${MIN_MENSAGEM} caracteres) para que el equipo pueda ayudarte.`,
    emailInvalidoTitulo: 'Revisa el correo',
    emailInvalido: 'Indica un correo válido para que el equipo pueda responderte.',
    erroTitulo: 'No se pudo enviar',
    erro: 'Ocurrió un problema al guardar tu mensaje. Inténtalo de nuevo.',
    ok: 'OK',
  },

  en: {
    title: 'Contact us',
    intro: 'Tell the Vênus team how we can help. We will reply to the email you provide.',
    assunto: 'Subject',
    assuntos: {
      duvida: 'Question',
      problema: 'App problem',
      sugestao: 'Suggestion',
      privacidade: 'Privacy and data',
      outro: 'Other',
    },
    email: 'Your email for the reply',
    emailPlaceholder: 'example@email.com',
    mensagem: 'Message',
    mensagemPlaceholder: 'Write your message here…',
    enviar: 'Send message',
    enviando: 'Sending...',
    sucessoTitulo: 'Message sent!',
    sucesso: 'Your message has been registered. The Vênus team can consult it in the administrative panel.',
    urgenteTitulo: 'Is it urgent?',
    urgenteTexto: 'This page is not for emergencies. Call 192 (SAMU), 188 (CVV) or 180 (violence against women).',
    faltaMensagemTitulo: 'Write your message',
    faltaMensagem: `Tell us a bit more (at least ${MIN_MENSAGEM} characters) so the team can help you.`,
    emailInvalidoTitulo: 'Check your email',
    emailInvalido: 'Enter a valid email so the team can reply to you.',
    erroTitulo: 'Could not send',
    erro: 'There was a problem saving your message. Please try again.',
    ok: 'OK',
  },
};

const emailValido = (valor) =>
  /^\S+@\S+\.\S+$/.test((valor || '').trim());

export default function FaleConosco() {
  const fontsLoaded = useConfigFonts();

  const { user } = useAuth();
  const { colors, dark, preferences } = usePreferences();
  const { modal, mostrarModal } = useModalConfirmacao();

  const t =
    TEXTS[preferences.idiomaUsuario || 'pt-BR'] || TEXTS['pt-BR'];

  const [assunto, setAssunto] = useState('duvida');
  const [email, setEmail] = useState(user?.emailUsuario || '');
  const [mensagem, setMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);

  function aviso(titulo, texto) {
    mostrarModal({
      tipo: 'aviso',
      titulo,
      mensagem: texto,
      textoConfirmar: t.ok,
    });
  }

  async function enviar() {
    console.log('TESTE: função enviar() executada');
    if (enviando) return;

    const emailLimpo = email.trim();
    const mensagemLimpa = mensagem.trim();

    if (mensagemLimpa.length < MIN_MENSAGEM) {
      return aviso(t.faltaMensagemTitulo, t.faltaMensagem);
    }

    if (!emailValido(emailLimpo)) {
      return aviso(t.emailInvalidoTitulo, t.emailInvalido);
    }

    setEnviando(true);

    try {
      await api.post('/fale-conosco', {
        assunto,
        email: emailLimpo,
        mensagem: mensagemLimpa,
      });

      setMensagem('');
      setAssunto('duvida');

      aviso(t.sucessoTitulo, t.sucesso);
    } catch (error) {
      console.log(
        'Erro ao enviar mensagem:',
        error.response?.data || error.message
      );

      const mensagemErro =
        error.response?.data?.message ||
        error.response?.data?.mensagem ||
        t.erro;

      aviso(t.erroTitulo, mensagemErro);
    } finally {
      setEnviando(false);
    }
  }

  if (!fontsLoaded) return null;

  const pinkSurface = dark ? colors.selectedBg : '#FDE4EA';

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <ScreenHeader title={t.title} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ScaledText
            style={[styles.intro, { color: colors.muted }]}
          >
            {t.intro}
          </ScaledText>

          <ScaledText
            style={[styles.label, { color: colors.muted }]}
          >
            {t.assunto}
          </ScaledText>

          <View style={styles.chips}>
            {ASSUNTOS.map(([id, icone]) => {
              const on = assunto === id;

              return (
                <TouchableOpacity
                  key={id}
                  activeOpacity={0.85}
                  onPress={() => setAssunto(id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: on
                        ? colors.wine
                        : colors.card,
                      borderColor: on
                        ? colors.wine
                        : colors.border,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  disabled={enviando}
                >
                  <Ionicons
                    name={icone}
                    size={14}
                    color={on ? '#FFFFFF' : colors.wine}
                  />

                  <ScaledText
                    style={[
                      styles.chipText,
                      { color: on ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {t.assuntos[id]}
                  </ScaledText>
                </TouchableOpacity>
              );
            })}
          </View>

          <View
            style={[
              styles.field,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <ScaledText
              style={[
                styles.fieldLabel,
                { color: colors.wine },
              ]}
            >
              {t.email}
            </ScaledText>

            <ScaledTextInput
              style={[
                styles.fieldInput,
                {
                  color: colors.text,
                  backgroundColor: colors.input,
                },
              ]}
              value={email}
              onChangeText={setEmail}
              placeholder={t.emailPlaceholder}
              placeholderTextColor="#B9A0A8"
              selectionColor={COLORS.wine}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!enviando}
              maxLength={254}
            />
          </View>

          <View
            style={[
              styles.field,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <ScaledText
              style={[
                styles.fieldLabel,
                { color: colors.wine },
              ]}
            >
              {t.mensagem}
            </ScaledText>

            <ScaledTextInput
              style={[
                styles.fieldInput,
                styles.fieldMulti,
                {
                  color: colors.text,
                  backgroundColor: colors.input,
                },
              ]}
              value={mensagem}
              onChangeText={setMensagem}
              placeholder={t.mensagemPlaceholder}
              placeholderTextColor="#B9A0A8"
              selectionColor={COLORS.wine}
              multiline
              textAlignVertical="top"
              maxLength={MAX_MENSAGEM}
              editable={!enviando}
            />

            <ScaledText
              style={[
                styles.counter,
                { color: colors.muted },
              ]}
            >
              {mensagem.length} / {MAX_MENSAGEM}
            </ScaledText>
          </View>

          <TouchableOpacity
            style={[
              styles.sendButton,
              {
                backgroundColor: colors.wine,
                opacity: enviando ? 0.7 : 1,
              },
            ]}
            activeOpacity={0.85}
            onPress={enviar}
            disabled={enviando}
            accessibilityRole="button"
            accessibilityLabel={t.enviar}
            accessibilityState={{ disabled: enviando, busy: enviando }}
          >
            {enviando ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Ionicons
                name="paper-plane-outline"
                size={16}
                color="#FFFFFF"
              />
            )}

            <ScaledText style={styles.sendText}>
              {enviando ? t.enviando : t.enviar}
            </ScaledText>
          </TouchableOpacity>

          <View
            style={[
              styles.urgente,
              { backgroundColor: pinkSurface },
            ]}
          >
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color={colors.wine}
            />

            <View style={{ flex: 1 }}>
              <ScaledText
                style={[
                  styles.urgenteTitulo,
                  { color: colors.text },
                ]}
              >
                {t.urgenteTitulo}
              </ScaledText>

              <ScaledText
                style={[
                  styles.urgenteTexto,
                  { color: colors.muted },
                ]}
              >
                {t.urgenteTexto}
              </ScaledText>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {modal}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 40,
  },

  intro: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: FONT.regular,
    marginBottom: 18,
  },

  label: {
    fontSize: 13,
    fontFamily: FONT.semibold,
    marginBottom: 8,
  },

  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 99,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },

  chipText: {
    fontSize: 13,
    fontFamily: FONT.bold,
  },

  field: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingTop: 9,
    paddingBottom: 8,
    marginBottom: 10,
  },

  fieldLabel: {
    fontSize: 10,
    fontFamily: FONT.extrabold,
  },

  fieldInput: {
    fontSize: 15,
    fontFamily: FONT.regular,
    paddingVertical: 2,
    paddingHorizontal: 0,
    outlineStyle: 'none',
  },

  fieldMulti: {
    minHeight: 130,
  },

  counter: {
    fontSize: 10.5,
    fontFamily: FONT.regular,
    textAlign: 'right',
    marginTop: 4,
  },

  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 22,
    paddingVertical: 13,
    marginTop: 8,
  },

  sendText: {
    fontSize: 14,
    fontFamily: FONT.bold,
    color: '#FFFFFF',
  },

  urgente: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 16,
    padding: 14,
    marginTop: 20,
  },

  urgenteTitulo: {
    fontSize: 13,
    fontFamily: FONT.extrabold,
  },

  urgenteTexto: {
    fontSize: 11.5,
    lineHeight: 17,
    fontFamily: FONT.regular,
    marginTop: 2,
  },
});
