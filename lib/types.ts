export type SocialLink = { label: string; url: string };

export type About = {
  name: string;
  tagline: string;
  location: string;
  email: string;
  avatar: string;
  /** Rich text (HTML) written in the admin editor. */
  bio: string;
  interests: string[];
  links: SocialLink[];
};

export type Project = {
  id: string;
  title: string;
  description: string;
  year: string;
  tags: string[];
  url: string;
  repo: string;
  image: string;
  featured: boolean;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  tags: string[];
  draft: boolean;
  /** Rich text (HTML) written in the admin editor. */
  content: string;
};
