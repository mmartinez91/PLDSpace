import { Component } from 'react';
export default class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { this.props.onFailure?.(error); }

  render() {
    if (this.state.failed && this.props.onFailure) return null;
    if (this.state.failed) return <div className="scene-error" role="alert"><h2>No hemos podido abrir la escena 3D.</h2><p>Comprueba tu conexión y la aceleración gráfica del navegador.</p><button onClick={() => window.location.reload()}>Reintentar</button></div>;
    return this.props.children;
  }
}

