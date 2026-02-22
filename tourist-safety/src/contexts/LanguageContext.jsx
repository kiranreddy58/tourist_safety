import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
    en: {
        dashboard_title: "Tourist Safety Dashboard",
        dashboard_subtitle: "Monitor your safety and receive real-time alerts",
        welcome: "Welcome back",
        tourist_id: "Tourist ID",
        real_time_active: "Real-time alerts active",
        connecting: "Connecting...",
        emergency_services: "Emergency Services",
        nearby_alerts: "Nearby Alerts & Updates",
        your_location: "Your Location",
        latitude: "Latitude",
        longitude: "Longitude",
        tracking_active: "Location tracking active",
        sos_trigger: "Emergency SOS",
        sos_modal_title: "Emergency Alert",
        sos_modal_msg: "You are about to send an emergency alert. Authorities will be notified of your location.",
        sos_cancel: "Cancel",
        sos_call_help: "Call for Help",
        sos_dispatched: "Help is on the way!",
        sos_dispatched_msg: "Help has been dispatched to your location. Please stay where you are.",
        police: "Police",
        ambulance: "Ambulance",
        fire: "Fire Department",
        no_alerts: "No alerts in your area. Stay safe!",
        loading: "Loading..."
    },
    hi: {
        dashboard_title: "पर्यटक सुरक्षा डैशबोर्ड",
        dashboard_subtitle: "अपनी सुरक्षा की निगरानी करें और रीयल-टाइम अलर्ट प्राप्त करें",
        welcome: "वापसी पर स्वागत है",
        tourist_id: "पर्यटक आईडी",
        real_time_active: "रीयल-टाइम अलर्ट सक्रिय",
        connecting: "जुड़ रहा है...",
        emergency_services: "आपातकालीन सेवाएं",
        nearby_alerts: "आस-पास के अलर्ट और अपडेट",
        your_location: "आपका स्थान",
        latitude: "अक्षांश",
        longitude: "देशांतर",
        tracking_active: "स्थान ट्रैकिंग सक्रिय",
        sos_trigger: "आपातकालीन SOS",
        sos_modal_title: "आपातकालीन अलर्ट",
        sos_modal_msg: "आप एक आपातकालीन अलर्ट भेजने वाले हैं। अधिकारियों को आपके स्थान की सूचना दी जाएगी।",
        sos_cancel: "रद्द करें",
        sos_call_help: "मदद के लिए कॉल करें",
        sos_dispatched: "मदद आ रही है!",
        sos_dispatched_msg: "आपके स्थान पर मदद भेज दी गई है। कृपया वहीं रहें।",
        police: "पुलिस",
        ambulance: "एम्बुलेंस",
        fire: "दमकल विभाग",
        no_alerts: "आपके क्षेत्र में कोई अलर्ट नहीं है। सुरक्षित रहें!",
        loading: "लोड हो रहा है..."
    },
    bn: {
        dashboard_title: "পর্যটক নিরাপত্তা ড্যাশবোর্ড",
        dashboard_subtitle: "আপনার নিরাপত্তা পর্যবেক্ষণ করুন এবং রিয়েল-টাইম সতর্কতা পান",
        welcome: "স্বাগতম",
        tourist_id: "ট্যুরিস্ট আইডি",
        real_time_active: "রিয়েল-টাইম সতর্কতা সক্রিয়",
        connecting: "সংযোগ করা হচ্ছে...",
        emergency_services: "জরুরি পরিষেবা",
        nearby_alerts: "আশেপাশের সতর্কতা এবং আপডেট",
        your_location: "আপনার অবস্থান",
        latitude: "অক্ষাংশ",
        longitude: "দ্রাঘিমাংশ",
        tracking_active: "অবস্থান ট্র্যাকিং সক্রিয়",
        sos_trigger: "জরুরি SOS",
        sos_modal_title: "জরুরি সতর্কতা",
        sos_modal_msg: "আপনি একটি জরুরি সতর্কতা পাঠাতে চলেছেন। কর্তৃপক্ষকে আপনার অবস্থান জানানো হবে।",
        sos_cancel: "বাতিল করুন",
        sos_call_help: "সাহায্যের জন্য কল করুন",
        sos_dispatched: "সাহায্য আসছে!",
        sos_dispatched_msg: "আপনার অবস্থানে সাহায্য পাঠানো হয়েছে। দয়া করে যেখানে আছেন সেখানেই থাকুন।",
        police: "পুলিশ",
        ambulance: "অ্যাম্বুলেন্স",
        fire: "অগ্নি নির্বাপক দপ্তর",
        no_alerts: "আপনার এলাকায় কোনো সতর্কতা নেই। নিরাপদ থাকুন!",
        loading: "লোড হচ্ছে..."
    },
    te: {
        dashboard_title: "పర్యాటక భద్రత డాష్‌బోర్డ్",
        dashboard_subtitle: "మీ భద్రతను పర్యవేక్షించండి మరియు నిజ-సమయ హెచ్చరికలను పొందండి",
        welcome: "మళ్ళీ స్వాగతం",
        tourist_id: "టూరిస్ట్ ఐడి",
        real_time_active: "నిజ-సమయ హెచ్చరికలు యాక్టివ్‌గా ఉన్నాయి",
        connecting: "కనెక్ట్ అవుతోంది...",
        emergency_services: "అత్యవసర సేవలు",
        nearby_alerts: "సమీప హెచ్చరికలు & అప్‌డేట్లు",
        your_location: "మీ స్థానం",
        latitude: "అక్షాంశం",
        longitude: "రేఖాంశం",
        tracking_active: "స్థాన ట్రాకింగ్ యాక్టివ్‌గా ఉంది",
        sos_trigger: "అత్యవసర SOS",
        sos_modal_title: "అత్యవసర హెచ్చరిక",
        sos_modal_msg: "మీరు అత్యవసర హెచ్చరికను పంపబోతున్నారు. మీ స్థానం గురించి అధికారులకు తెలియజేయబడుతుంది.",
        sos_cancel: "రద్దు చేయండి",
        sos_call_help: "సహాయం కోసం కాల్ చేయండి",
        sos_dispatched: "సహాయం వస్తోంది!",
        sos_dispatched_msg: "మీ స్థానానికి సహాయం పంపబడింది. దయచేసి మీరు ఉన్న చోటే ఉండండి.",
        police: "పోలీసు",
        ambulance: "అంబులెన్స్",
        fire: "ఫైర్ డిపార్ట్‌మెంట్",
        no_alerts: "మీ ప్రాంతంలో హెచ్చరికలు లేవు. సురక్షితంగా ఉండండి!",
        loading: "లోడ్ అవుతోంది..."
    },
    mr: {
        dashboard_title: "पर्यटक सुरक्षा डॅशबोर्ड",
        dashboard_subtitle: "तुमच्या सुरक्षिततेवर लक्ष ठेवा आणि रिअल-टाइम अलर्ट मिळवा",
        welcome: "पुन्हा स्वागत आहे",
        tourist_id: "पर्यटक आयडी",
        real_time_active: "रिअल-टाइम अलर्ट सक्रिय",
        connecting: "कनेक्ट होत आहे...",
        emergency_services: "आणीबाणी सेवा",
        nearby_alerts: "जवळील अलर्ट आणि अपडेट्स",
        your_location: "तुमचे स्थान",
        latitude: "अक्षांश",
        longitude: "रेखांश",
        tracking_active: "स्थान ट्रॅकिंग सक्रिय",
        sos_trigger: "आणीबाणी SOS",
        sos_modal_title: "आणीबाणी अलर्ट",
        sos_modal_msg: "तुम्ही आणीबाणीचा अलर्ट पाठवणार आहात. अधिकाऱ्यांना तुमच्या स्थानाची माहिती दिली जाईल.",
        sos_cancel: "रद्द करा",
        sos_call_help: "मदतीसाठी कॉल करा",
        sos_dispatched: "मदत येत आहे!",
        sos_dispatched_msg: "तुमच्या स्थानावर मदत पाठवण्यात आली आहे. कृपया तुम्ही जेथे आहात तेथेच राहा.",
        police: "पोलीस",
        ambulance: "रुग्णवाहिका",
        fire: "अग्निशमन विभाग",
        no_alerts: "तुमच्या परिसरात कोणतेही अलर्ट नाहीत. सुरक्षित राहा!",
        loading: "लोड होत आहे..."
    },
    ta: {
        dashboard_title: "சுற்றுலா பாதுகாப்பு டாஷ்போர்டு",
        dashboard_subtitle: "உங்கள் பாதுகாப்பைக் கண்காணித்து நிகழ்நேர விழிப்பூட்டல்களைப் பெறுங்கள்",
        welcome: "மீண்டும் வருக",
        tourist_id: "சுற்றுலாப் பயணி ஐடி",
        real_time_active: "நிகழ்நேர விழிப்பூட்டல்கள் செயலில் உள்ளன",
        connecting: "இணைக்கிறது...",
        emergency_services: "அவசர சேவைகள்",
        nearby_alerts: "அருகிலுள்ள விழிப்பூட்டல்கள் மற்றும் புதுப்பிப்புகள்",
        your_location: "உங்கள் இருப்பிடம்",
        latitude: "அட்சரேகை",
        longitude: "தீர்க்கரேகை",
        tracking_active: "இருப்பிடம் கண்காணிப்பு செயலில் உள்ளது",
        sos_trigger: "அவசர SOS",
        sos_modal_title: "அவசர விழிப்பூட்டல்",
        sos_modal_msg: "நீங்கள் அவசர எச்சரிக்கையை அனுப்ப உள்ளீர்கள். அதிகாரிகளுக்கு உங்கள் இருப்பிடம் தெரிவிக்கப்படும்.",
        sos_cancel: "ரத்து செய்",
        sos_call_help: "உதவிக்கு அழைக்கவும்",
        sos_dispatched: "உதவி வந்து கொண்டிருக்கிறது!",
        sos_dispatched_msg: "உங்கள் இருப்பிடத்திற்கு உதவி அனுப்பப்பட்டுள்ளது. தயவுசெய்து நீங்கள் இருக்கும் இடத்திலேயே இருக்கவும்.",
        police: "காவல்துறை",
        ambulance: "ஆம்புலன்ஸ்",
        fire: "தீயணைப்புத் துறை",
        no_alerts: "உங்கள் பகுதியில் விழிப்பூட்டல்கள் ஏதுமில்லை. பாதுகாப்பாக இருங்கள்!",
        loading: "ஏற்றுகிறது..."
    }
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(localStorage.getItem('language') || 'en');

    const t = (key) => {
        return translations[language][key] || translations['en'][key] || key;
    };

    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
