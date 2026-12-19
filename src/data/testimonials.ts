export interface Testimonial {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  image: string;
  result: string;
}

export const testimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Emmanuel K.',
    role: 'Competitive Athlete',
    rating: 5,
    text: 'Me-Fit completely changed my approach to fitness. The C24/7 supplement gave me energy I never had before, and the team\'s guidance was exceptional. I gained 8kg of lean muscle in 3 months.',
    image: 'https://images.pexels.com/photos/1680172/pexels-photo-1680172.jpeg?auto=compress&cs=tinysrgb&w=200',
    result: '+8kg lean muscle',
  },
  {
    id: '2',
    name: 'Diane M.',
    role: 'Fitness Enthusiast',
    rating: 5,
    text: 'I was skeptical at first, but the NitroTech Whey Protein is absolutely incredible. My recovery time has been cut in half and I feel stronger every week. The team is so knowledgeable and supportive.',
    image: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=200',
    result: '-12kg body fat',
  },
  {
    id: '3',
    name: 'Jean Baptiste R.',
    role: 'Marathon Runner',
    rating: 5,
    text: 'The Complete Phyto-Energizer has been a game changer for my endurance training. I have more energy, better focus, and my immune system has never been stronger. Highly recommend Me-Fit.',
    image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200',
    result: 'PR at Kigali Marathon',
  },
  {
    id: '4',
    name: 'Claudine A.',
    role: 'Gym Owner',
    rating: 5,
    text: 'I recommend Me-Fit to all my clients. The product quality is unmatched and the team always goes above and beyond. RestorLyf has helped many of my older clients feel and look years younger.',
    image: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200',
    result: 'Transformed 50+ clients',
  },
  {
    id: '5',
    name: 'Patrick N.',
    role: 'Bodybuilder',
    rating: 5,
    text: 'Mass Tech Extreme 2000 is exactly what I needed for my off-season bulk. Combined with Prince\'s training program, I hit my heaviest competition weight ever. Me-Fit is the real deal.',
    image: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=200',
    result: 'National Championship Qualifier',
  },
  {
    id: '6',
    name: 'Sandrine U.',
    role: 'Yoga Instructor',
    rating: 5,
    text: 'Even as a yoga practitioner, the nutritional support from Me-Fit supplements has been invaluable. The team helped me find products that align with my wellness philosophy. Absolutely love it here.',
    image: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=200',
    result: 'Better flexibility & energy',
  },
];
