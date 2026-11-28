import { useAuth } from '../../context/AuthContext';
import { useRecurso } from '../aprender/conteudos';
import { urlFoto } from '../utils/fotoPerfil';

// URL da foto de perfil que a pessoa colocou no cadastro (mesma fonte da tela de Perfil: /me, ou a sessão).
export default function useMinhaFoto() {
  const { user, isGuest } = useAuth();
  const perfil = useRecurso('/me', {}, !!user && !isGuest);
  return urlFoto(perfil.dados?.usuario?.fotoPerfilUsuario || user?.fotoPerfilUsuario);
}
