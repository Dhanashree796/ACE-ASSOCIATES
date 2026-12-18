export const COMPANY_INFO = {
  name: 'ACE ASSOCIATES',
  tagline: 'Industrial Automation Solution',
  established: '2005–06',
  proprietor: 'Rajiv S. Ghugare',
  address: 'G72/G73, M.I.D.C., Gokulshirgaon, Kolhapur, Maharashtra – 416234.',
  email: 'aceassociates2007@rediffmail.com',
  phones: ['09890259717', '8975379883'],
};

export const PRIMARY_NAV_ITEMS = [
  { label: 'Home', path: '/' },
  {
    label: 'About Us',
    path: '/about',
    children: [
      { label: 'About Us', path: '/about' },
      { label: 'Company Profile', path: '/company-profile' },
    ],
  },
  { label: 'Company Profile', path: '/company-profile' },
  {
    label: 'Services',
    path: '/services',
    children: [
      { label: 'All Services', path: '/services' },
      { label: 'Automation Products', path: '/products' },
    ],
  },
  { label: 'Products', path: '/products' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Clients', path: '/clients' },
  { label: 'Careers', path: '/careers' },
  { label: 'Contact Us', path: '/contact' },
];

export const ENQUIRY_CTA = {
  label: 'Enquiry',
  path: '/enquiry',
};

export const FOOTER_QUICK_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Company Profile', path: '/company-profile' },
  { label: 'Clients', path: '/clients' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Careers', path: '/careers' },
  { label: 'Contact Us', path: '/contact' },
];

export const FOOTER_SERVICE_LINKS = [
  { label: 'Services', path: '/services' },
  { label: 'Products', path: '/products' },
  { label: 'Request an Enquiry', path: '/enquiry' },
];
