import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText } from '../../context/ScaledText';
import { FONT } from '../componentes/VenusUI';

const TINTA = '#4A1020';
const CORES_AVATAR = ['#F4A6B7', '#E9C9A0', '#C9B8F0', '#A8DDBF', '#F6CC8A', '#9DD0EC'];

function corDoAvatar(nome = '') {
  let soma = 0;
  for (let i = 0; i < nome.length; i += 1) soma += nome.charCodeAt(i);
  return CORES_AVATAR[soma % CORES_AVATAR.length];
}

// Avatar da autora de uma publicação: inicial do nome, ou ícone para quem é anônima.
export function AvatarMulher({ nome, tamanho = 44 }) {
  const anonima = !nome || nome === 'Anônima';
  return (
    <View style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: anonima ? '#C9A4AC' : corDoAvatar(nome), alignItems: 'center', justifyContent: 'center' }}>
      {anonima
        ? <Ionicons name="person" size={tamanho * 0.45} color="#FFFFFF" />
        : <ScaledText style={{ fontFamily: FONT.extrabold, fontSize: tamanho * 0.4, color: TINTA }}>{nome.charAt(0).toUpperCase()}</ScaledText>}
    </View>
  );
}
