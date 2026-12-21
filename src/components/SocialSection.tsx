import { getSocialLinks } from '@/data/socials';
import { FiArrowUpRight } from 'react-icons/fi';

/** Big follow cards for the store's social accounts. Renders nothing until a handle is set. */
export default function SocialSection() {
  const links = getSocialLinks();
  if (links.length === 0) return null;

  return (
    <section aria-labelledby="social-heading" className="max-w-7xl mx-auto px-4 md:px-8 py-16">
      <div className="section-heading">
        <div className="section-heading-bar" />
        <span className="section-heading-text">Follow along</span>
      </div>
      <h2 id="social-heading" className="section-title mb-8">
        Find us where you scroll.
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {links.map(({ network, label, icon: Icon, pitch, href, handle }) => (
          <li key={network}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col justify-between gap-10 border-2 border-black p-6 transition hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white"
            >
              <div className="flex items-start justify-between">
                <Icon className="text-4xl" aria-hidden />
                <FiArrowUpRight className="text-2xl transition group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden />
              </div>
              <div>
                <p className="text-3xl font-extrabold tracking-tighter leading-none">{label}</p>
                <p className="mt-2 text-sm opacity-70">
                  {handle} · {pitch}
                </p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
