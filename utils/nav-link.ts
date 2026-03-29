
export interface Links {
    name: string;
    link: string;
}

const links : Links[] = [
    {
        name: 'courses',
        link: '/courses'
    },
    {
        name: 'dashboard',
        link: '/dashboard',
    },

]

export function getLink(name: string): string{
  const found = links.find((item) => item.name === name);
  return found?.link ?? '';
}