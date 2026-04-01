import type { FormEvent } from "react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import "./AuthForm.css";

interface AuthFormProps {
  onClose: () => void;
}

export function AuthForm({ onClose }: AuthFormProps) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      if (mode === "signIn") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }

      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "인증 처리 중 오류가 발생했습니다.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-form-backdrop">
      <div className="auth-form-modal" data-testid="auth-form">
        <div className="auth-form-header">
          <h2>{mode === "signIn" ? "→ 로그인" : "✦ 회원가입"}</h2>
          <button type="button" className="auth-form-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form className="auth-form-body" onSubmit={handleSubmit}>
          <label className="auth-form-field">
            <span>이메일</span>
            <input
              data-testid="auth-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="이메일을 입력하세요"
              required
            />
          </label>
          <label className="auth-form-field">
            <span>비밀번호</span>
            <input
              data-testid="auth-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="비밀번호를 입력하세요"
              required
            />
          </label>
          {errorMessage ? (
            <p className="auth-form-error">{errorMessage}</p>
          ) : null}
          <button data-testid="auth-submit" type="submit" disabled={submitting}>
            {submitting
              ? "처리 중..."
              : mode === "signIn"
                ? "로그인"
                : "회원가입"}
          </button>
          <button
            data-testid="auth-toggle"
            type="button"
            className="auth-form-toggle"
            onClick={() =>
              setMode((current) => (current === "signIn" ? "signUp" : "signIn"))
            }
          >
            {mode === "signIn" ? "회원가입으로 전환" : "로그인으로 전환"}
          </button>
        </form>
      </div>
    </div>
  );
}
