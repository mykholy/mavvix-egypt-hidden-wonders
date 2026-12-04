export default function robots(){const base=process.env.SITE_URL;return {rules:{userAgent:'*',allow:'/',disallow:['/admin','/admin/']},...(base?{sitemap:new URL('/sitemap.xml',base).href}:{})};}
