import { Component, type ReactNode } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import GamePage from "@/pages/GamePage";

interface EBState { error: Error | null }

class ErrorBoundary extends Component<{ children: ReactNode }, EBState> {
  state: EBState = { error: null };

  static getDerivedStateFromError(error: Error): EBState {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (error) {
      return (
        <div style={{ padding: 32, fontFamily: "monospace", direction: "ltr" }}>
          <h2 style={{ color: "red" }}>Runtime Error</h2>
          <pre style={{ whiteSpace: "pre-wrap", color: "#b91c1c" }}>
            {error.message}
            {"\n\n"}
            {error.stack}
          </pre>
          <button
            onClick={() => {
              localStorage.removeItem("lwwn-msarak-v1");
              this.setState({ error: null });
            }}
            style={{ marginTop: 16, padding: "8px 16px", cursor: "pointer" }}
          >
            Clear saved state &amp; retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Switch>
          <Route path="/" component={GamePage} />
          <Route path="*" component={GamePage} />
        </Switch>
      </WouterRouter>
    </ErrorBoundary>
  );
}

export default App;
