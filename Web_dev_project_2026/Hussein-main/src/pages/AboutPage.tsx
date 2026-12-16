import { Link } from 'react-router-dom';
import { Target, Heart, Users, Award, ArrowRight } from 'lucide-react';

const values = [
  {
    icon: Target,
    title: 'Results-Driven',
    description: 'Every product we sell and every service we provide is focused on one goal: your results. We measure our success by your transformation.',
  },
  {
    icon: Heart,
    title: 'Health First',
    description: 'We believe true fitness goes beyond aesthetics. We promote holistic health — physical, mental, and nutritional wellbeing for everyone.',
  },
  {
    icon: Users,
    title: 'Community',
    description: 'Me-Fit is more than a store. It\'s a community of athletes, beginners, and fitness enthusiasts all pushing each other to be better.',
  },
  {
    icon: Award,
    title: 'Quality Guaranteed',
    description: 'We source only 100% authentic products from the world\'s most trusted brands. No counterfeits, no compromises.',
  },
];

const milestones = [
  { year: '2016', event: 'Me-Fit founded in Kigali, Rwanda' },
  { year: '2018', event: 'Expanded to 3 retail locations across Rwanda' },
  { year: '2020', event: 'Launched online delivery service nationwide' },
  { year: '2022', event: 'Partnered with AIM Global for exclusive products' },
  { year: '2024', event: 'Serving 10,000+ clients across East Africa' },
];

export default function AboutPage() {
  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <section className="py-32 overflow-hidden relative">
        <div
          className="bg-cover bg-center absolute inset-0"
          style={{
            backgroundImage:
              'url(https://images.pexels.com/photos/1552252/pexels-photo-1552252.jpeg?auto=compress&cs=tinysrgb&w=1600)',
          }}
        />
        <div className="bg-black/70 absolute inset-0" />
        <div className="px-4 max-w-7xl mx-auto text-center relative sm:px-6 lg:px-8">
          <p className="section-subtitle">Our Story</p>
          <h1 className="mb-6 text-6xl text-white heading-display lg:text-7xl">
            About <span className="text-orange-500">Kigali Protein </span>Store
          </h1>
          <p className="text-zinc-300 text-xl max-w-2xl mx-auto leading-relaxed">
            Born in Kigali, built for champions. Our purpose is simple: to let everyone get fit.
          </p>
        </div>
      </section>

      <section className="py-24 bg-zinc-950">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 items-center">
            <div>
              <p className="section-subtitle">Who We Are</p>
              <h2 className="mb-6 text-white section-title">
                Rwanda's Premier <span className="text-orange-500">Fitness Hub</span>
              </h2>
              <div className="space-y-4 text-zinc-400 leading-relaxed">
                <p>
                  Me-Fit was founded with a vision to make world-class fitness products and expertise accessible to everyone in Rwanda and across East Africa. We started with a simple belief: that every person, regardless of their starting point, deserves the tools and guidance to achieve peak health.
                </p>
                <p>
                  Today, we are Rwanda's most trusted fitness supplement retailer, offering a curated selection of premium products from globally recognized brands alongside exclusive supplements available only through us.
                </p>
                <p>
                  Our team of certified professionals — trainers, nutritionists, and product specialists — works tirelessly to ensure you get the right products with the right guidance for your unique goals.
                </p>
              </div>
              <Link to="/team" className="mt-8 btn-primary">
                Meet Our Team <ArrowRight size={16} />
              </Link>
            </div>
            <div className="relative">
              <img
                src="https://images.pexels.com/photos/3838389/pexels-photo-3838389.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="About Me-Fit"
                className="w-full rounded-sm object-cover aspect-[4/3]"
              />
              <div className="p-6 bg-orange-500 rounded-sm absolute -bottom-6 -left-6">
                <div className="text-white font-black text-3xl">8+</div>
                <div className="text-orange-100 text-sm uppercase tracking-wider">Years of Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-zinc-900/30">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <p className="section-subtitle">What Drives Us</p>
            <h2 className="text-white section-title">Our Core <span className="text-orange-500">Values</span></h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, description }) => (
              <div key={title} className="p-6 card hover:border-orange-500/30 transition-all duration-300 group">
                <div className="mb-4 w-12 h-12 bg-orange-500/10 rounded-sm justify-center group-hover:bg-orange-500 flex items-center transition-colors duration-300">
                  <Icon size={22} className="text-orange-500 group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="mb-3 text-white font-bold text-base uppercase tracking-wider">{title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-zinc-950">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 items-start">
            <div>
              <p className="section-subtitle">Our Journey</p>
              <h2 className="mb-8 text-white section-title">
                Growing <span className="text-orange-500">Stronger</span> Together
              </h2>
              <div className="relative">
                <div className="top-0 bottom-0 w-0.5 bg-zinc-800 absolute left-4" />
                <div className="space-y-8">
                  {milestones.map((m, i) => (
                    <div key={i} className="relative pl-12">
                      <div className="w-8 h-8 bg-orange-500 rounded-sm justify-center text-white font-black text-xs absolute left-0 flex items-center">
                        {m.year.slice(2)}
                      </div>
                      <div className="mb-1 text-orange-500 text-xs font-bold uppercase tracking-wider">{m.year}</div>
                      <div className="text-white font-semibold">{m.event}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '10,000+', label: 'Satisfied Clients' },
                { value: '50+', label: 'Premium Products' },
                { value: '4', label: 'Expert Team Members' },
                { value: '100%', label: 'Authentic Products' },
              ].map((stat) => (
                <div key={stat.label} className="p-6 card text-center hover:border-orange-500/30 transition-all duration-300">
                  <div className="mb-2 text-4xl font-black text-orange-500">{stat.value}</div>
                  <div className="text-zinc-400 text-sm uppercase tracking-wider">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-orange-500">
        <div className="flex-col px-4 gap-8 max-w-7xl mx-auto justify-between sm:px-6 lg:px-8 flex md:flex-row items-center">
          <div>
            <h2 className="text-white font-black text-3xl lg:text-4xl uppercase tracking-wider">
              Ready to Transform Your Life?
            </h2>
            <p className="mt-2 text-orange-100">Start your fitness journey with Me-Fit today.</p>
          </div>
          <div className="gap-4 flex shrink-0">
            <Link
              to="/products"
              className="px-6 py-3 gap-2 bg-white text-orange-500 font-bold text-sm rounded-sm hover:bg-zinc-100 uppercase tracking-wider transition-colors inline-flex items-center"
            >
              Shop Now <ArrowRight size={16} />
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 gap-2 border border-white text-white font-bold text-sm rounded-sm hover:bg-white hover:text-orange-500 uppercase tracking-wider transition-all inline-flex items-center"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
