import Renderer from "./Renderer"; // ADD THIS

export default function Preview({ ui }: any) {
  const theme =
    ui?.theme === "futuristic-neon"
      ? "bg-black text-white floating-particles neon-fog"
      : //   ? "bg-black text-white cyber-grid cyber-particles cyber-noise scanlines"
        "bg-white text-black";

  return (
    <div className={`relative h-full overflow-auto ${theme}`}>
      {ui ? <Renderer ui={ui} /> : "Your website will appear here..."}
    </div>
  );
}
