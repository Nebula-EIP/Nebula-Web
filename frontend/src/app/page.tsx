import { Hero } from '@/components/landing/Hero';
import { ProductFlow } from '@/components/landing/ProductFlow';
import { Ecosystem } from '@/components/landing/Ecosystem';

const landing = {
  hero: {
    status: 'In development',
    title: 'The visual C++ editor.',
    description:
      'Shape your program as a graph, connect its logic, and turn the result into C++ code.',
    cta: {
      label: 'Explore the project',
      href: 'https://github.com/Nebula-EIP/Nebula-App',
    },
  },
  productFlow: {
    steps: [
      {
        number: '01',
        title: 'Design visually',
        description:
          'Arrange nodes and connect their inputs and outputs to express how the program works.',
      },
      {
        number: '02',
        title: 'Generate C++',
        description:
          'Transform the graph into C++ project files without hiding the generated result.',
      },
      {
        number: '03',
        title: 'Extend the editor',
        description:
          'Grow the workspace with reusable plugins built for different projects and workflows.',
      },
    ],
  },
  ecosystem: {
    eyebrow: 'The Nebula ecosystem',
    title: 'The editor is only the beginning.',
    description:
      'The web platform will connect Nebula users with the tools and conversations around their projects.',
    platformTitle: 'Web platform',
    items: [
      {
        title: 'Plugin marketplace',
        description:
          'Discover, publish, buy, and sell extensions for the editor.',
      },
      {
        title: 'Community forum',
        description:
          'Discuss plugins, share ideas, and talk with other Nebula users.',
      },
    ],
    status: 'Planned',
  },
} as const;

export default function Home() {
  return (
    <main className="flex-1">
      <Hero {...landing.hero} />
      <ProductFlow {...landing.productFlow} />
      <Ecosystem {...landing.ecosystem} />
    </main>
  );
}
