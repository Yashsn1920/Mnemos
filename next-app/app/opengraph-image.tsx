import { ImageResponse } from "next/og"

export const alt = "Mnemos — Remember everything you read."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "hsl(236, 100%, 80%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            width: 920,
            height: 390,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "56px 64px",
            border: "6px solid black",
            borderRadius: 5,
            backgroundColor: "white",
            boxShadow: "12px 12px 0 black",
          }}
        >
          <div style={{ fontSize: 88, fontWeight: 900, lineHeight: 1 }}>Mnemos</div>
          <div style={{ marginTop: 24, fontSize: 34, fontWeight: 500 }}>
            Remember everything you read.
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 38,
              padding: "12px 18px",
              border: "3px solid black",
              borderRadius: 5,
              backgroundColor: "#FACC00",
              fontFamily: "monospace",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            FREE · LOCAL-FIRST
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
