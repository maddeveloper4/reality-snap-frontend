'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

/**
 * Dual-language support (English + Telugu) as required by the proposal.
 * The dictionary covers the high-visibility UI surfaces (navigation, hero,
 * footer, cookie consent, common actions). Any missing key falls back to the
 * English string, then to the key itself, so untranslated screens never break.
 */
export const translations = {
  en: {
    // Navigation
    'nav.buy': 'Buy',
    'nav.rent': 'Rent',
    'nav.sell': 'Sell',
    'nav.projects': 'Projects',
    'nav.vendors': 'Vendors',
    'nav.builders': 'Builders',
    'nav.brokers': 'Agents',
    'nav.auction': 'Auction',
    'nav.magazine': 'Magazine',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'nav.dashboard': 'Dashboard',
    'nav.profile': 'Profile',
    'nav.settings': 'Settings',
    'nav.adminPanel': 'Admin Panel',
    'nav.logout': 'Logout',
    'nav.notifications': 'Notifications',
    'nav.saved': 'Saved Properties',
    'nav.favorites': 'Favorites',
    'nav.maps': 'Maps',
    'nav.savedSearches': 'Saved Searches',
    'nav.myProperties': 'My Properties',
    'nav.leads': 'Leads',
    'nav.myProjects': 'My Projects',
    'nav.myServices': 'My Listings',
    'nav.createListing': 'Create Listing',
    'nav.verification': 'Verification',
    'nav.cta.postProperty': 'Post Property',
    'nav.cta.postRequirement': 'Post Requirement',
    'nav.cta.postProject': 'Post Project',
    'nav.cta.postService': 'Post Service',
    'nav.staffPanel': 'Staff Panel',
    // Footer
    'footer.desc': "Hyderabad's comprehensive real estate marketplace.",
    'footer.desc2': 'Find your dream property, connect with agents, explore new projects, and make informed investment decisions with AI-powered insights.',
    'footer.explore': 'Explore',
    'footer.buyProperty': 'Buy Property',
    'footer.rentProperty': 'Rent Property',
    'footer.commercial': 'Commercial',
    'footer.newProjects': 'New Projects',
    'footer.auctions': 'Auctions',
    'footer.builders': 'Builders',
    'footer.brokers': 'Agents',
    'footer.vendors': 'Vendors',
    'footer.magazine': 'Magazine',
    'footer.tools': 'Tools',
    'footer.emiCalculator': 'EMI Calculator',
    'footer.affordability': 'Affordability Check',
    'footer.compare': 'Compare Properties',
    'footer.hotspots': 'Hotspots',
    'footer.propertyMap': 'Property Map',
    'footer.savedSearches': 'Saved Searches',
    'footer.pricing': 'Pricing Plans',
    'footer.company': 'Company',
    'footer.about': 'About Us',
    'footer.careers': 'Careers',
    'footer.contact': 'Contact Us',
    'footer.newsletter': 'Newsletter',
    'footer.legal': 'Legal',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Use',
    'footer.cookies': 'Cookie Policy',
    'footer.sitemap': 'Sitemap',
    'footer.location': 'Hyderabad, Telangana, India',
    'footer.rights': 'All rights reserved.',
    

    // Common actions
    'common.search': 'Search',
    'common.viewAll': 'View All',
    'common.learnMore': 'Learn More',
    'common.getStarted': 'Get Started',
    // Hero
    'home.hero.titleA': 'Find Your Dream',
    'home.hero.titleB': 'Property',
    'home.hero.subtitle': 'Explore thousands of verified properties across Hyderabad with AI-powered insights, investment scoring, and smart recommendations.',
    'home.hero.searchPlaceholder': 'Search by locality, landmark or project name in Hyderabad...',
    'home.search.buy': 'Buy',
    'home.search.rent': 'Rent',
    'home.search.projects': 'Projects',
    'home.type.residential': 'Residential',
    'home.type.commercial': 'Commercial',
    'home.type.land': 'Land & Plots',
    // Sections
    'home.whyChoose.title': 'Why Choose Us',
    'home.whyChoose.subtitle': 'AI-powered platform with verified listings and comprehensive tools for property buyers, sellers, and investors.',
    'home.cities.title': 'Explore by Locality',
    'home.cities.subtitle': "Find properties in Hyderabad's most sought-after localities",
    'home.platform.title': 'Explore Our Platform',
    'home.cta.title': 'Ready to Find Your Perfect Property?',
    'home.cta.subtitle': "Join thousands of buyers and sellers on Hyderabad's smartest real estate platform.",
    'home.cta.primary': 'Get Started Free',
    'home.cta.secondary': 'Browse Properties',
    // Cookie consent
    'cookie.title': 'We value your privacy',
    'cookie.body': 'We use cookies to enhance your browsing experience, serve personalised content, and analyse our traffic. You can choose which categories to allow.',
    'cookie.necessary': 'Necessary',
    'cookie.necessaryNote': 'Always on',
    'cookie.analytics': 'Analytics',
    'cookie.marketing': 'Marketing',
    'cookie.acceptAll': 'Accept all',
    'cookie.rejectAll': 'Reject all',
    'cookie.savePrefs': 'Save preferences',
    'cookie.privacyPolicy': 'Privacy Policy',
    // Brokers / Agents
    'brokers.title': 'Find an Agent',
    'brokers.subtitle': 'Connect with verified real estate agents in Hyderabad. Browse active listings and get expert guidance for your next property.',
    'brokers.searchPlaceholder': 'Search agents by name...',
    'brokers.cityPlaceholder': 'City',
    'brokers.empty': 'No agents found.',
    'brokers.listings': 'Active Listings',
    'brokers.contact': 'Contact',
    'brokers.viewProfile': 'View Profile',

    // About
    'about.title': 'About Realto',
    'about.heroDesc': "Hyderabad's comprehensive real estate marketplace — helping buyers, sellers, tenants, and investors find the right property and make informed decisions with AI-powered insights.",
    'about.mission.title': 'Our Mission',
    'about.mission.p1': "Buying or renting a home is one of life's biggest decisions. We're on a mission to make that journey transparent, simple, and trustworthy — bringing listings, projects, builders, vendors, auctions, and market intelligence together in one place.",
    'about.mission.p2': 'From your first search to the final handshake, Realto gives you the tools and verified information you need at every step.',
    'about.stats.categories': 'Property Categories',
    'about.stats.bilingual': 'Bilingual Platform',
    'about.stats.insights': 'Powered Insights',
    'about.stats.verified': 'Verified Focus',
    'about.offer.title': 'What We Offer',
    'about.offer.search.title': 'Smart Property Search',
    'about.offer.search.desc': 'Buy, rent, and explore residential, commercial, and land listings with powerful filters and verified details.',
    'about.offer.ai.title': 'AI Investment Insights',
    'about.offer.ai.desc': 'Investment scores, growth predictions, EMI and affordability tools to help you decide with confidence.',
    'about.offer.projects.title': 'New Projects & Builders',
    'about.offer.projects.desc': 'Discover RERA-registered projects and connect directly with reputed builders and developers.',
    'about.offer.auctions.title': 'Auctions & Vendors',
    'about.offer.auctions.desc': 'Bank and DRT property auctions, plus a curated directory of home-service vendors.',
    'about.offer.secure.title': 'Verified & Secure',
    'about.offer.secure.desc': 'Verified listings, legal document checks, and secure communication between buyers and sellers.',
    'about.offer.local.title': 'Built for Hyderabad',
    'about.offer.local.desc': 'Bilingual experience in English and Telugu, designed for the Hyderabad real estate market.',
    'about.values.title': 'Our Values',
    'about.values.transparency.title': 'Transparency',
    'about.values.transparency.desc': 'Clear pricing, verified information, and no hidden surprises.',
    'about.values.people.title': 'People First',
    'about.values.people.desc': 'Every feature is built to make property decisions simpler for real people.',
    'about.values.trust.title': 'Trust',
    'about.values.trust.desc': 'We protect your data and only connect you with credible parties.',
    'about.cta.title': 'Ready to find your place?',
    'about.cta.desc': 'Start exploring verified listings, new projects, and AI-powered insights today.',
    'about.cta.browse': 'Browse Properties',
    'about.cta.contact': 'Contact Us',
  },
  te: {
    // Navigation
    'nav.buy': 'కొనండి',
    'nav.rent': 'అద్దె',
    'nav.sell': 'అమ్మండి',
    'nav.projects': 'ప్రాజెక్టులు',
    'nav.vendors': 'విక్రేతలు',
    'nav.builders': 'బిల్డర్లు',
    'nav.brokers': 'ఏజెంట్లు',
    'nav.auction': 'వేలం',
    'nav.magazine': 'మ్యాగజైన్',
    'nav.login': 'లాగిన్',
    'nav.register': 'నమోదు',
    'nav.dashboard': 'డాష్‌బోర్డ్',
    'nav.profile': 'ప్రొఫైల్',
    'nav.settings': 'సెట్టింగ్‌లు',
    'nav.adminPanel': 'అడ్మిన్ ప్యానెల్',
    'nav.logout': 'లాగ్ అవుట్',
    'nav.notifications': 'నోటిఫికేషన్‌లు',
    'nav.saved': 'సేవ్ చేసిన ప్రాపర్టీలు',
    'nav.favorites': 'ఇష్టమైనవి',
    'nav.maps': 'మ్యాప్స్',
    'nav.savedSearches': 'సేవ్ చేసిన శోధనలు',
    'nav.myProperties': 'నా ఆస్తులు',
    'nav.leads': 'లీడ్స్',
    'nav.myProjects': 'నా ప్రాజెక్టులు',
    'nav.myServices': 'నా లిస్టింగ్స్',
    'nav.createListing': 'లిస్టింగ్ సృష్టించండి',
    'nav.verification': 'ధృవీకరణ',
    'nav.cta.postProperty': 'ఆస్తిని పోస్ట్ చేయండి',
    'nav.cta.postRequirement': 'రిక్వైర్మెంట్ పోస్ట్ చేయండి',
    'nav.cta.postProject': 'ప్రాజెక్టు పోస్ట్ చేయండి',
    'nav.cta.postService': 'సేవను పోస్ట్ చేయండి',
    'nav.staffPanel': 'స్టాఫ్ ప్యానెల్',

    // Sidebars
    'Overview': 'అవలోకనం',
    'Create Project': 'ప్రాజెక్టు సృష్టించండి',
    'My Projects': 'నా ప్రాజెక్టులు',
    'Leads & Inquiries': 'లీడ్స్ & విచారణలు',
    'Messages': 'సందేశాలు',
    'Customer Reviews': 'కస్టమర్ సమీక్షలు',
    'AI Analytics': 'AI విశ్లేషణలు',
    'Builder Profile': 'బిల్డర్ ప్రొఫైల్',
    'Subscription': 'సబ్‌స్క్రిప్షన్',
    'Help & Support': 'సహాయం & మద్దతు',
    'Settings': 'సెట్టింగ్‌లు',
    'Create Listing': 'లిస్టింగ్ సృష్టించండి',
    'My Listings': 'నా లిస్టింగ్స్',
    'Verification': 'ధృవీకరణ',
    'My Leads & Inquiries': 'నా లీడ్స్ & విచారణలు',
    'Saved Properties': 'సేవ్ చేసిన ఆస్తులు',
    'Agent Profile': 'ఏజెంట్ ప్రొఫైల్',
    'My Team': 'నా బృందం',
    'Dashboard': 'డాష్‌బోర్డ్',
    'Moderation Queue': 'మోడరేషన్ క్యూ',
    'Magazine CMS': 'మ్యాగజైన్ CMS',
    'Users': 'వినియోగదారులు',
    'Roles & Permissions': 'పాత్రలు & అనుమతులు',
    'Properties': 'ఆస్తులు',
    'Projects': 'ప్రాజెక్టులు',
    'Builders': 'బిల్డర్లు',
    'Vendors': 'విక్రేతలు',
    'KYC Verification': 'KYC ధృవీకరణ',
    'Auctions': 'వేలం',
    'Create Auction': 'వేలం సృష్టించండి',
    'Revenue': 'ఆదాయం',
    'Subscriptions': 'సబ్‌స్క్రిప్షన్లు',
    'Analytics': 'విశ్లేషణలు',
    'Newsletter': 'వార్తాలేఖ',
    'Support Tickets': 'మద్దతు టిక్కెట్లు',
    'Audit Logs': 'ఆడిట్ లాగ్స్',
    'Platform Settings': 'ప్లాట్‌ఫారమ్ సెట్టింగ్‌లు',

    // Footer
    'footer.desc': 'హైదరాబాద్ యొక్క సమగ్ర రియల్ ఎస్టేట్ మార్కెట్.',
    'footer.desc2': 'మీ కలల ఆస్తిని కనుగొనండి, ఏజెంట్లతో కనెక్ట్ అవ్వండి, కొత్త ప్రాజెక్టులను అన్వేషించండి మరియు AI- ఆధారిత అంతర్దృష్టులతో సరైన పెట్టుబడి నిర్ణయాలు తీసుకోండి.',
    'footer.explore': 'అన్వేషించండి',
    'footer.buyProperty': 'ఆస్తి కొనండి',
    'footer.rentProperty': 'ఆస్తి అద్దెకు',
    'footer.commercial': 'వాణిజ్య',
    'footer.newProjects': 'కొత్త ప్రాజెక్టులు',
    'footer.auctions': 'వేలం',
    'footer.builders': 'బిల్డర్లు',
    'footer.brokers': 'ఏజెంట్లు',
    'footer.vendors': 'విక్రేతలు',
    'footer.magazine': 'మ్యాగజైన్',
    'footer.tools': 'టూల్స్',
    'footer.emiCalculator': 'EMI కాలిక్యులేటర్',
    'footer.affordability': 'స్థోమత తనిఖీ',
    'footer.compare': 'ఆస్తులను సరిపోల్చండి',
    'footer.hotspots': 'మార్కెట్ హాట్‌స్పాట్‌లు',
    'footer.propertyMap': 'ప్రాపర్టీ మ్యాప్',
    'footer.savedSearches': 'సేవ్ చేసిన శోధనలు',
    'footer.pricing': 'ధర ప్రణాళికలు',
    'footer.company': 'కంపెనీ',
    'footer.about': 'మా గురించి',
    'footer.careers': 'కెరీర్స్',
    'footer.contact': 'మమ్మల్ని సంప్రదించండి',
    'footer.newsletter': 'న్యూస్ లెటర్',
    'footer.legal': 'లీగల్',
    'footer.privacy': 'గోప్యతా విధానం',
    'footer.terms': 'వాడుక నిబంధనలు',
    'footer.cookies': 'కుక్కీ విధానం',
    'footer.sitemap': 'సైట్‌మ్యాప్',
    'footer.location': 'హైదరాబాద్, తెలంగాణ, ఇండియా',
    'footer.rights': 'సర్వ హక్కులు ప్రత్యేకించబడినవి.',

    // Common actions
    'common.search': 'వెతకండి',
    'common.viewAll': 'అన్నీ చూడండి',
    'common.learnMore': 'మరింత తెలుసుకోండి',
    'common.getStarted': 'ప్రారంభించండి',
    // Hero
    'home.hero.titleA': 'మీ కలల',
    'home.hero.titleB': 'ఆస్తిని కనుగొనండి',
    'home.hero.subtitle': 'AI ఆధారిత అంతర్దృష్టులు, పెట్టుబడి స్కోరింగ్ మరియు స్మార్ట్ సిఫార్సులతో హైదరాబాద్‌లో వేలాది ధృవీకరించబడిన ఆస్తులను అన్వేషించండి.',
    'home.hero.searchPlaceholder': 'హైదరాబాద్‌లో ప్రాంతం, ల్యాండ్‌మార్క్ లేదా ప్రాజెక్ట్ పేరుతో వెతకండి...',
    'home.search.buy': 'కొనండి',
    'home.search.rent': 'అద్దె',
    'home.search.projects': 'ప్రాజెక్టులు',
    'home.type.residential': 'నివాస',
    'home.type.commercial': 'వాణిజ్య',
    'home.type.land': 'భూమి & ప్లాట్లు',
    // Sections
    'home.whyChoose.title': 'మమ్మల్ని ఎందుకు ఎంచుకోవాలి',
    'home.whyChoose.subtitle': 'ఆస్తి కొనుగోలుదారులు, విక్రేతలు మరియు పెట్టుబడిదారుల కోసం ధృవీకరించబడిన లిస్టింగ్‌లు మరియు సమగ్ర సాధనాలతో AI ఆధారిత వేదిక.',
    'home.cities.title': 'ప్రాంతం వారీగా అన్వేషించండి',
    'home.cities.subtitle': 'హైదరాబాద్‌లోని అత్యంత ప్రముఖ ప్రాంతాలలో ఆస్తులను కనుగొనండి',
    'home.platform.title': 'మా వేదికను అన్వేషించండి',
    'home.cta.title': 'మీ సరైన ఆస్తిని కనుగొనడానికి సిద్ధంగా ఉన్నారా?',
    'home.cta.subtitle': 'హైదరాబాద్‌లోని అత్యంత స్మార్ట్ రియల్ ఎస్టేట్ వేదికలో వేలాది మంది కొనుగోలుదారులు మరియు విక్రేతలతో చేరండి.',
    'home.cta.primary': 'ఉచితంగా ప్రారంభించండి',
    'home.cta.secondary': 'ఆస్తులను బ్రౌజ్ చేయండి',
    // Cookie consent
    'cookie.title': 'మీ గోప్యతకు మేము విలువ ఇస్తాము',
    'cookie.body': 'మీ బ్రౌజింగ్ అనుభవాన్ని మెరుగుపరచడానికి, వ్యక్తిగతీకరించిన కంటెంట్‌ను అందించడానికి మరియు మా ట్రాఫిక్‌ను విశ్లేషించడానికి మేము కుకీలను ఉపయోగిస్తాము. ఏ వర్గాలను అనుమతించాలో మీరు ఎంచుకోవచ్చు.',
    'cookie.necessary': 'అవసరమైనవి',
    'cookie.necessaryNote': 'ఎల్లప్పుడూ ఆన్',
    'cookie.analytics': 'విశ్లేషణలు',
    'cookie.marketing': 'మార్కెటింగ్',
    'cookie.acceptAll': 'అన్నీ అంగీకరించండి',
    'cookie.rejectAll': 'అన్నీ తిరస్కరించండి',
    'cookie.savePrefs': 'ప్రాధాన్యతలను సేవ్ చేయండి',
    'cookie.privacyPolicy': 'గోప్యతా విధానం',
    // Brokers / Agents
    'brokers.title': 'ఏజెంట్‌ను కనుగొనండి',
    'brokers.subtitle': 'హైదరాబాద్‌లో ధృవీకరించబడిన రియల్ ఎస్టేట్ ఏజెంట్లతో కనెక్ట్ అవ్వండి. యాక్టివ్ లిస్టింగ్‌లను బ్రౌజ్ చేయండి మరియు మీ తదుపరి ఆస్తి కోసం నిపుణుల మార్గదర్శకత్వాన్ని పొందండి.',
    'brokers.searchPlaceholder': 'పేరుతో ఏజెంట్లను వెతకండి...',
    'brokers.cityPlaceholder': 'నగరం',
    'brokers.empty': 'ఏజెంట్లు కనుగొనబడలేదు.',
    'brokers.listings': 'యాక్టివ్ లిస్టింగ్‌లు',
    'brokers.contact': 'సంప్రదించండి',
    'brokers.viewProfile': 'ప్రొఫైల్ చూడండి',

    // About
    'about.title': 'రియాలిటీ స్నాప్ గురించి',
    'about.heroDesc': 'హైదరాబాద్ యొక్క సమగ్ర రియల్ ఎస్టేట్ మార్కెట్ — కొనుగోలుదారులు, విక్రేతలు, అద్దెదారులు మరియు పెట్టుబడిదారులు సరైన ఆస్తిని కనుగొనడంలో మరియు AI-ఆధారిత అంతర్దృష్టులతో సరైన నిర్ణయాలు తీసుకోవడంలో సహాయపడుతుంది.',
    'about.mission.title': 'మా లక్ష్యం',
    'about.mission.p1': 'ఇల్లు కొనడం లేదా అద్దెకు తీసుకోవడం జీవితంలోని అతిపెద్ద నిర్ణయాలలో ఒకటి. ఆ ప్రయాణాన్ని పారదర్శకంగా, సరళంగా మరియు నమ్మదగినదిగా చేయడమే మా లక్ష్యం — లిస్టింగ్‌లు, ప్రాజెక్టులు, బిల్డర్లు, విక్రేతలు, వేలం మరియు మార్కెట్ మేధస్సును ఒకే చోట తీసుకురావడం.',
    'about.mission.p2': 'మీ మొదటి శోధన నుండి చివరి ఒప్పందం వరకు, ప్రతి దశలో మీకు అవసరమైన సాధనాలు మరియు ధృవీకరించబడిన సమాచారాన్ని రియాలిటీ స్నాప్ మీకు అందిస్తుంది.',
    'about.stats.categories': 'ఆస్తి వర్గాలు',
    'about.stats.bilingual': 'ద్విభాషా వేదిక',
    'about.stats.insights': 'అంతర్దృష్టులు',
    'about.stats.verified': 'ధృవీకరించబడినవి',
    'about.offer.title': 'మేము అందించేవి',
    'about.offer.search.title': 'స్మార్ట్ ప్రాపర్టీ సెర్చ్',
    'about.offer.search.desc': 'శక్తివంతమైన ఫిల్టర్లు మరియు ధృవీకరించబడిన వివరాలతో నివాస, వాణిజ్య మరియు భూమి లిస్టింగ్‌లను కొనండి, అద్దెకు తీసుకోండి మరియు అన్వేషించండి.',
    'about.offer.ai.title': 'AI పెట్టుబడి అంతర్దృష్టులు',
    'about.offer.ai.desc': 'నమ్మకంతో నిర్ణయించుకోవడంలో మీకు సహాయపడే పెట్టుబడి స్కోర్‌లు, వృద్ధి అంచనాలు, EMI మరియు స్థోమత సాధనాలు.',
    'about.offer.projects.title': 'కొత్త ప్రాజెక్టులు & బిల్డర్లు',
    'about.offer.projects.desc': 'RERA-నమోదిత ప్రాజెక్టులను కనుగొనండి మరియు ప్రసిద్ధ బిల్డర్లు మరియు డెవలపర్‌లతో నేరుగా కనెక్ట్ అవ్వండి.',
    'about.offer.auctions.title': 'వేలం & విక్రేతలు',
    'about.offer.auctions.desc': 'బ్యాంక్ మరియు DRT ఆస్తి వేలం, అలాగే గృహ-సేవ విక్రేతల డైరెక్టరీ.',
    'about.offer.secure.title': 'ధృవీకరించబడినవి & సురక్షితమైనవి',
    'about.offer.secure.desc': 'ధృవీకరించబడిన లిస్టింగ్‌లు, చట్టపరమైన పత్ర తనిఖీలు మరియు కొనుగోలుదారులు మరియు విక్రేతల మధ్య సురక్షితమైన కమ్యూనికేషన్.',
    'about.offer.local.title': 'హైదరాబాద్ కోసం నిర్మించబడింది',
    'about.offer.local.desc': 'హైదరాబాద్ రియల్ ఎస్టేట్ మార్కెట్ కోసం రూపొందించిన ఇంగ్లీష్ మరియు తెలుగులో ద్విభాషా అనుభవం.',
    'about.values.title': 'మా విలువులు',
    'about.values.transparency.title': 'పారదర్శకత',
    'about.values.transparency.desc': 'స్పష్టమైన ధర, ధృవీకరించబడిన సమాచారం మరియు దాచిన ఆశ్చర్యాలు లేవు.',
    'about.values.people.title': 'ప్రజలకు ప్రాధాన్యత',
    'about.values.people.desc': 'నిజమైన వ్యక్తులకు ఆస్తి నిర్ణయాలను సులభతరం చేయడానికి ప్రతి ఫీచర్ నిర్మించబడింది.',
    'about.values.trust.title': 'నమ్మకం',
    'about.values.trust.desc': 'మేము మీ డేటాను రక్షిస్తాము మరియు మిమ్మల్ని విశ్వసనీయ పార్టీలతో మాత్రమే కనెక్ట్ చేస్తాము.',
    'about.cta.title': 'మీ స్థానాన్ని కనుగొనడానికి సిద్ధంగా ఉన్నారా?',
    'about.cta.desc': 'ధృవీకరించబడిన లిస్టింగ్‌లు, కొత్త ప్రాజెక్టులు మరియు AI-ఆధారిత అంతర్దృష్టులను ఈ రోజే అన్వేషించడం ప్రారంభించండి.',
    'about.cta.browse': 'ఆస్తులను బ్రౌజ్ చేయండి',
    'about.cta.contact': 'మమ్మల్ని సంప్రదించండి',
  },
};

const LanguageContext = createContext(null);

const STORAGE_KEY = 'lang';
const SUPPORTED = ['en', 'te'];

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState('en');

  // Hydrate from localStorage on mount (guarded for SSR/static export).
  useEffect(() => {
    /* Multi-language temporarily disabled
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && SUPPORTED.includes(stored)) setLangState(stored);
    } catch { }
    */
  }, []);

  // Keep <html lang> in sync for accessibility/SEO.
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    /* Multi-language temporarily disabled
    if (!SUPPORTED.includes(next)) return;
    setLangState(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { }
    */
  }, []);

  const t = useCallback(
    // Multi-language temporarily disabled
    (key) => translations.en[key] ?? key,
    // (key) => translations[lang]?.[key] ?? translations.en[key] ?? key,
    [] // [lang] removed
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, languages: SUPPORTED }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};
