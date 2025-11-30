import { motion } from "framer-motion";

export default function Renderer({ ui }: any) {
  if (!ui) return null;

  const sections = Array.isArray(ui.sections) ? ui.sections : [];

  return (
    <div className="space-y-28 p-14 relative">
      {sections.map((section: any, i: number) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.2 }}
          className="relative"
        >
          {/* NAVBAR */}
          {section.type === "navbar" && (
            <nav className="flex justify-between items-center p-4 bg-black/40 backdrop-blur-xl rounded-2xl shadow-[0_0_20px_cyan] text-cyan-300">
              <h1 className="text-2xl font-bold drop-shadow-[0_0_10px_cyan]">
                {section.logo}
              </h1>
              <div className="flex gap-6">
                {section.links?.map((link: string, idx: number) => (
                  <span
                    key={idx}
                    className="cursor-pointer hover:text-white transition"
                  >
                    {link}
                  </span>
                ))}
              </div>
            </nav>
          )}

          {/* HERO */}
          {section.type === "hero" && (
            <div
              className="rounded-2xl p-20 shadow-[0_0_40px_cyan] bg-cover bg-center relative"
              style={{
                backgroundImage: section.background
                  ? `url(${section.background})`
                  : "none",
              }}
            >
              <h1 className="text-6xl font-extrabold text-cyan-300 drop-shadow-[0_0_20px_cyan]">
                {section.title}
              </h1>
              <p className="text-2xl mt-4 text-cyan-200">{section.subtitle}</p>
            </div>
          )}

          {/* ABOUT */}
          {section.type === "about" && (
            <div className="flex gap-10 items-center bg-black/40 backdrop-blur-xl p-10 rounded-2xl shadow-[0_0_30px_purple]">
              {section.image && (
                <img
                  src={section.image}
                  className="w-56 h-56 rounded-xl object-cover border border-purple-600 shadow-[0_0_15px_purple]"
                />
              )}
              <div>
                <h2 className="text-4xl font-bold text-purple-300">
                  {section.title}
                </h2>
                <p className="text-gray-300 mt-3">{section.content}</p>
              </div>
            </div>
          )}

          {/* SERVICES */}
          {section.type === "services" && (
            <div>
              <h2 className="text-4xl font-bold text-cyan-300 mb-6">
                Services
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {section.items?.map((s: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-6 bg-black/50 rounded-2xl shadow-[0_0_20px_cyan]"
                  >
                    <div className="text-5xl mb-4">{s.icon}</div>
                    <h3 className="text-2xl font-bold text-cyan-200">
                      {s.name}
                    </h3>
                    <p className="text-gray-300 mt-3">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROJECTS */}
          {section.type === "projects" && (
            <div>
              <h2 className="text-4xl font-bold text-cyan-300 mb-6">
                Projects
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {section.items?.map((p: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-6 bg-black/40 rounded-2xl shadow-[0_0_25px_cyan]"
                  >
                    {p.image && (
                      <img
                        src={p.image}
                        className="w-full h-56 object-cover rounded-xl mb-4 shadow-[0_0_20px_cyan]"
                      />
                    )}
                    <h3 className="text-2xl font-bold text-cyan-200">
                      {p.name}
                    </h3>
                    <p className="text-gray-300 mt-2">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS */}
          {section.type === "testimonials" && (
            <div>
              <h2 className="text-4xl font-bold text-purple-300 mb-6">
                Testimonials
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {section.items?.map((t: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-8 bg-black/30 rounded-2xl shadow-[0_0_25px_purple] text-center"
                  >
                    {t.avatar && (
                      <img
                        src={t.avatar}
                        className="w-20 h-20 rounded-full mx-auto mb-4 shadow-[0_0_10px_purple]"
                      />
                    )}
                    <p className="text-gray-300 italic">"{t.quote}"</p>
                    <h3 className="text-purple-200 font-bold mt-3">{t.name}</h3>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          {section.type === "cta" && (
            <div className="text-center p-16 bg-black/40 rounded-2xl shadow-[0_0_40px_purple]">
              <h2 className="text-5xl font-extrabold text-purple-300">
                {section.title}
              </h2>
              <a
                href={section.link}
                className="inline-block mt-6 px-10 py-4 text-xl bg-purple-600 rounded-full shadow-[0_0_20px_purple]"
              >
                {section.button}
              </a>
            </div>
          )}

          {/* CONTACT */}
          {section.type === "contact" && (
            <div className="p-12 bg-black/40 rounded-2xl shadow-[0_0_40px_cyan]">
              <h2 className="text-4xl font-bold text-cyan-300 mb-6">Contact</h2>
              <p className="text-gray-300">📧 {section.email}</p>
              <p className="text-gray-300 mt-2">📞 {section.phone}</p>
              <p className="text-gray-300 mt-2">📍 {section.location}</p>
            </div>
          )}

          {/* FOOTER */}
          {section.type === "footer" && (
            <footer className="text-center py-10 text-gray-400 mt-10">
              {section.text}
            </footer>
          )}
        </motion.div>
      ))}
    </div>
  );
}
