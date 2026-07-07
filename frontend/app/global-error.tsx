"use client";

/** 根布局级错误兜底（自带 html/body）。 */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="zh">
      <body
        style={{
          background: "#0d1110",
          color: "#f7faf8",
          fontFamily: "system-ui, sans-serif",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>
            出了点问题 / Something went wrong
          </h1>
          <p style={{ marginTop: 8, color: "#c0cac5" }}>请重试或刷新页面。</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: 20,
              padding: "8px 20px",
              borderRadius: 999,
              background: "#173F3A",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            重试
          </button>
        </div>
      </body>
    </html>
  );
}
