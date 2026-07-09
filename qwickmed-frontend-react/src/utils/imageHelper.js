export const getPlaceholderImage = (productName = '') => {
    const lowerName = productName.toLowerCase();
    
    if (lowerName.includes('syp') || lowerName.includes('syrup') || lowerName.includes('susp')) {
        return '/images/placeholders/generic_syrup.png';
    }
    if (lowerName.includes('inj') || lowerName.includes('vial') || lowerName.includes('amp')) {
        return '/images/placeholders/generic_injection.png';
    }
    if (lowerName.includes('cream') || lowerName.includes('oint') || lowerName.includes('gel')) {
        return '/images/placeholders/generic_cream.png';
    }
    if (lowerName.includes('drop') || lowerName.includes('eye drop') || lowerName.includes('ear drop')) {
        return '/images/placeholders/generic_drops.png';
    }
    if (lowerName.includes('cap') || lowerName.includes('capsule')) {
        return '/images/placeholders/generic_capsule.png';
    }
    
    // Default to tablet if 'tab' or 'tablet' is present, or as a general fallback if no other keywords match
    return '/images/placeholders/generic_tablet.png';
};

export const getCleanImageUrl = (product, productName) => {
    let img = product?.imageUrl || product?.image;
    
    // Check for watermarked competitor domains or generic scrape domains
    const watermarkedDomains = ['truemeds', 'netmeds', '1mg', 'onemg', 'pharmeasy', 'apollopharmacy', 'medplus', 'practo', 'flipkart', 'amazon', 'tata1mg'];
    
    if (img) {
        const lowerImg = img.toLowerCase();
        const hasWatermark = watermarkedDomains.some(domain => lowerImg.includes(domain));
        if (hasWatermark) {
            img = null; // Reject this image, force fallback
        }
    }
    
    return img || getPlaceholderImage(productName);
};
