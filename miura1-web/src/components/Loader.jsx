import { useProgress } from '@react-three/drei';
export default function Loader() {
  const { active, progress, errors } = useProgress();
  if (!active && errors.length === 0) return null;
  return (
    <div className="loading-notice" role="status">
      {errors.length ? 'No se ha podido cargar el modelo. Recarga para reintentarlo.' : 'Preparando la escena · ' + Math.round(progress) + '%'}
    </div>
  );
}

