import { Component } from 'react';
export default class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="scene-error" role="alert"><h2>No hemos podido abrir la escena 3D.</h2><p>Comprueba tu conexión y la aceleración gráfica del navegador.</p><button onClick={() => window.location.reload()}>Reintentar</button></div>;
    return this.props.children;
  }
}

