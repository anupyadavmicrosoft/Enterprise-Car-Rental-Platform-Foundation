import React, { useEffect } from 'react';

export interface SEOMetadataProps {
  title: string;
  description: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  type?: 'website' | 'article' | 'product';
  jsonLdData?: Record<string, any>;
}

export const SEOMetadata: React.FC<SEOMetadataProps> = ({
  title,
  description,
  keywords = ['Car Rental', 'Luxury Car Rental', 'Exotic Car Hire', 'Chauffeur Service', 'Enterprise Fleet'],
  canonicalUrl = 'https://enterprise-luxury-rentals.com',
  ogImage = 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=80',
  type = 'website',
  jsonLdData,
}) => {
  const fullTitle = `${title} | Enterprise Luxury Fleet & Car Rental`;

  useEffect(() => {
    // Dynamically set document title for client SPA preview
    document.title = fullTitle;

    // Set meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // Set OpenGraph title
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', fullTitle);

    // Set OpenGraph image
    let ogImg = document.querySelector('meta[property="og:image"]');
    if (!ogImg) {
      ogImg = document.createElement('meta');
      ogImg.setAttribute('property', 'og:image');
      document.head.appendChild(ogImg);
    }
    ogImg.setAttribute('content', ogImage);
  }, [fullTitle, description, ogImage]);

  const defaultJsonLd = jsonLdData || {
    '@context': 'https://schema.org',
    '@type': 'AutoRental',
    name: 'Enterprise Luxury Car Rental',
    description: description,
    url: canonicalUrl,
    logo: 'https://enterprise-luxury-rentals.com/logo.png',
    telephone: '+1-800-555-LUXURY',
    priceRange: '$$$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '500 Fifth Avenue, Suite 4200',
      addressLocality: 'New York',
      addressRegion: 'NY',
      postalCode: '10110',
      addressCountry: 'US',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '40.7532',
      longitude: '-73.9822',
    },
  };

  return (
    <>
      {/* HTML Metadata Comments for Next.js Head & SEO Inspection */}
      <div className="hidden" data-seo-title={fullTitle} data-seo-desc={description}>
        {/*
          SEO Metadata Head Injector:
          <title>{fullTitle}</title>
          <meta name="description" content={description} />
          <meta name="keywords" content={keywords.join(', ')} />
          <link rel="canonical" href={canonicalUrl} />
          <meta property="og:type" content={type} />
          <meta property="og:title" content={fullTitle} />
          <meta property="og:description" content={description} />
          <meta property="og:image" content={ogImage} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={fullTitle} />
          <meta name="twitter:description" content={description} />
        */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(defaultJsonLd) }}
        />
      </div>
    </>
  );
};
