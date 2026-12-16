import { Instagram, Twitter, Linkedin, MessageCircle,  } from 'lucide-react';
import { teamMembers } from '../data/team';
import StarRating from '../components/StarRating';

export default function TeamPage() {
  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="py-16 bg-zinc-900 border-b border-zinc-800">
        <div className="px-4 max-w-7xl mx-auto text-center sm:px-6 lg:px-8">
          <p className="section-subtitle">The Experts</p>
          <h1 className="mb-4 text-5xl text-white heading-display lg:text-6xl">Our Team</h1>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Meet the dedicated professionals behind Me-Fit. Our team of certified trainers, nutritionists, and specialists are here to guide your transformation.
          </p>
        </div>
      </div>

      <div className="px-4 py-20 max-w-7xl mx-auto sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {teamMembers.map((member) => (
            <div key={member.id} className="card overflow-hidden group hover:border-orange-500/30 transition-all duration-300">
              <div className="overflow-hidden relative aspect-[3/4]">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="bg-gradient-to-t absolute inset-0 from-zinc-950 via-transparent to-transparent" />
                <div className="p-4 bottom-0 absolute left-0 right-0">
                  <div className="gap-2 flex">
                    {member.social.instagram && (
                      <a
                        href={member.social.instagram}
                        className="w-8 h-8 bg-zinc-800/80 text-white rounded-sm justify-center backdrop-blur-sm hover:bg-orange-500 flex items-center transition-colors"
                        aria-label="Instagram"
                      >
                        <Instagram size={14} />
                      </a>
                    )}
                    {member.social.twitter && (
                      <a
                        href={member.social.twitter}
                        className="w-8 h-8 bg-zinc-800/80 text-white rounded-sm justify-center backdrop-blur-sm hover:bg-orange-500 flex items-center transition-colors"
                        aria-label="Twitter"
                      >
                        <Twitter size={14} />
                      </a>
                    )}
                    {member.social.linkedin && (
                      <a
                        href={member.social.linkedin}
                        className="w-8 h-8 bg-zinc-800/80 text-white rounded-sm justify-center backdrop-blur-sm hover:bg-orange-500 flex items-center transition-colors"
                        aria-label="LinkedIn"
                      >
                        <Linkedin size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-5">
                <h3 className="mb-0.5 text-white font-bold text-base">{member.name}</h3>
                <p className="mb-2 text-orange-500 text-xs font-bold uppercase tracking-wider">{member.role}</p>

                <StarRating rating={member.rating} size={13} />

                <p className="mt-3 text-zinc-400 text-sm leading-relaxed">{member.bio}</p>

                <div className="flex-wrap mt-4 gap-1.5 flex">
                  {member.specialties.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-1 text-xs bg-zinc-800 text-zinc-400 rounded-sm"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <button className="mt-5 gap-2 py-2.5 w-full justify-center bg-zinc-800 text-zinc-300 rounded-sm text-xs font-bold flex items-center hover:bg-orange-500 hover:text-white uppercase tracking-wider transition-all duration-200">
                  <MessageCircle size={14} />
                  Chat with {member.name.split(' ')[0]}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 p-8 bg-zinc-900 border border-zinc-800 rounded-sm text-center lg:p-12">
          <p className="section-subtitle">Join the Team</p>
          <h2 className="mb-4 text-white section-title">
            Are You a Fitness <span className="text-orange-500">Professional?</span>
          </h2>
          <p className="mb-8 text-zinc-400 max-w-xl mx-auto">
            We're always looking for passionate trainers, nutritionists, and wellness experts to join our growing team.
          </p>
          <a href=" https://wa.me/250788293009" className="btn-primary">
            Apply Now
          </a>
        </div>
      </div>
    </div>
  );
}
