import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#fbfbfa",
          padding: "80px",
        }}
      >
        <div style={{ width: 18, height: 18, borderRadius: 99, background: "#1fff93" }} />
        <div
          style={{
            marginTop: 28,
            fontSize: 72,
            lineHeight: 1.05,
            letterSpacing: -2,
            color: "#0f1412",
            fontWeight: 600,
            maxWidth: 900,
          }}
        >
          One sentence. The message to send.
        </div>
      </div>
    ),
    { ...size },
  );
}
