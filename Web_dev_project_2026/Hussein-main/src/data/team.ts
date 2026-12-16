export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  rating: number;
  specialties: string[];
  social: {
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    email: string;
    Phone: number;
  };
}

export const teamMembers: TeamMember[] = [


  {
    id: 'hussein',
    name: 'Hussein Omar UWIMANA',
    role: 'Product Specialist',
    bio: 'Expert in fitness supplements with deep knowledge of product formulations. Helps clients find the right supplements to match their goals and lifestyle.',
    image: 'images/hussein_profile.jpeg',
    rating: 5,
    specialties: ['Supplement Analysis', 'Product Consultation', 'Sports Science', 'Customer Support', 'Nutrition Guidance', 'Fitness Trainer'],
    social: {
      instagram: 'href="https://www.instagram.com/kigaliproteinstore?igsh=MTJlYWJmbDJ2amQxaQ=="',
      twitter: 'href="https://twitter.com/KigaliProteinStore"',
      linkedin: 'href="https://www.linkedin.com/in/hussein-omar-uwimana-0b1a4b1b3/"',
      email: 'href="mailto:kigalifitnesshub@gmail.com"',
      Phone: +250788293009,
    },
  },
];
