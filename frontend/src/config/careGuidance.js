/**
 * Educational Care & Wellness Guidance configuration mapped to the four
 * dataset classification categories returned by the prediction API.
 *
 * Important: These are educational suggestions tied to model-predicted dataset
 * categories, NOT confirmed clinical diagnoses or medical prescriptions.
 */

export const GUIDANCE_DISCLAIMER =
  "This application is an experimental AI research project. Its MRI classification results are not a medical diagnosis. The predicted category may be incorrect and must not be used to make treatment or medication decisions. Consult a qualified healthcare professional for clinical assessment and personalized care.";

export const CHECKLIST_DISCLAIMER =
  "This daily wellness checklist is optional and intended solely for everyday organization. Completing checklist items does not treat, cure, or prevent Alzheimer's disease.";

export const GUIDANCE_CATEGORY_META = [
  { id: "dailyRoutine", code: "A", title: "Daily Routine", icon: "CalendarClock" },
  { id: "nutritionHydration", code: "B", title: "Nutrition & Hydration", icon: "Droplets" },
  { id: "physicalActivity", code: "C", title: "Physical Activity", icon: "Footprints" },
  { id: "sleepMentalWellness", code: "D", title: "Sleep & Mental Wellness", icon: "Moon" },
  { id: "homeSafety", code: "E", title: "Home Safety", icon: "ShieldCheck" },
  { id: "caregiverSupport", code: "F", title: "Caregiver Support", icon: "HeartHandshake" },
];

export const STAGE_GUIDANCE_BY_CLASS = {
  NonDemented: {
    classKey: "NonDemented",
    displayLabel: "Non-Demented",
    badgeText: "General Brain-Health Focus",
    accentTone: "teal",
    overviewTitle: "Maintaining Everyday Brain Health & Preventive Habits",
    overviewSummary:
      "For scans grouped under the Non-Demented stage, educational guidance focuses on sustaining healthy daily routines, balanced nutrition, regular physical movement, restorative sleep, and proactive lifestyle habits.",
    emphasisCategories: ["dailyRoutine", "nutritionHydration", "physicalActivity"],
    defaultExpandedIds: ["dailyRoutine", "nutritionHydration", "physicalActivity"],
    categories: {
      dailyRoutine: {
        subtitle: "Consistent schedules, planning, and cognitive engagement",
        points: [
          "Maintain consistent daily wake-up, meal, and rest schedules to support steady cognitive rhythm.",
          "Use digital or wall calendars, notebooks, and gentle reminders to organize appointments and tasks.",
          "Encourage mentally stimulating and social activities such as reading, puzzles, hobbies, and community conversation.",
        ],
      },
      nutritionHydration: {
        subtitle: "Everyday balanced meals and steady hydration",
        points: [
          "Follow general balanced-diet guidance emphasizing whole foods, vegetables, fruits, whole grains, and lean proteins.",
          "Maintain adequate fluid intake across the day by keeping water easily accessible.",
          "Encourage regular meal timings rather than skipping meals to support sustained daily energy.",
        ],
      },
      physicalActivity: {
        subtitle: "Safe, regular movement suited to personal ability",
        points: [
          "Engage in comfortable, regular physical activity aligned with individual fitness and mobility.",
          "Incorporate safe daily walking, gentle stretching, or light outdoor movement.",
          "Discuss any new exercise routine or intensity changes with a qualified healthcare professional.",
        ],
      },
      sleepMentalWellness: {
        subtitle: "Restful sleep habits and emotional balance",
        points: [
          "Keep a consistent bedtime and wake-up routine, even on weekends.",
          "Create a quiet, dimly lit, and comfortable sleeping environment.",
          "Support emotional well-being through stress-management habits, relaxation, and social connection.",
        ],
      },
      homeSafety: {
        subtitle: "Practical home organization and preventive awareness",
        points: [
          "Keep walkways clear of loose cords or clutter to reduce everyday trip and fall hazards.",
          "Store commonly used items such as keys, glasses, and documents in consistent, visible locations.",
          "Ensure good hallway, stairway, and bathroom lighting for comfortable visibility.",
          "Consider shared check-ins or support from family whenever living arrangements or mobility needs change.",
        ],
      },
      caregiverSupport: {
        subtitle: "Supportive communication and shared wellness habits",
        points: [
          "Practice patient, open communication about health goals, memory concerns, and everyday preferences.",
          "Support full independence in daily decision-making and personal routines.",
          "Encourage ongoing social interaction with family, friends, and community groups.",
          "Seek professional guidance or caregiver education early if new memory or daily-living questions arise.",
        ],
      },
    },
    caregiverTips: [
      "Respect personal independence while keeping open, non-judgmental conversations about everyday wellness.",
      "Share enjoyable social or mentally engaging activities together rather than framing routines as monitoring.",
      "Keep a general record of any noticeable changes in sleep, mood, or recall to discuss with a doctor if needed.",
    ],
    checklistItems: [
      { id: "nd-1", label: "Followed a consistent morning and meal schedule", category: "Daily Routine" },
      { id: "nd-2", label: "Spent time on a mentally engaging or social activity", category: "Daily Routine" },
      { id: "nd-3", label: "Drank water regularly throughout the day", category: "Nutrition & Hydration" },
      { id: "nd-4", label: "Completed safe walking or light physical movement", category: "Physical Activity" },
      { id: "nd-5", label: "Prepared a calm, screen-free wind-down before sleep", category: "Sleep & Mental Wellness" },
    ],
  },

  VeryMildDemented: {
    classKey: "VeryMildDemented",
    displayLabel: "Very Mild Dementia",
    badgeText: "Memory Aids & Routine Support",
    accentTone: "sky",
    overviewTitle: "Memory Aids, Gentle Reminders & Routine Management",
    overviewSummary:
      "For scans grouped under the Very Mild Dementia stage, educational guidance emphasizes simple memory aids, predictable daily structures, calm reassurance, and keeping everyday environments organized.",
    emphasisCategories: ["dailyRoutine", "sleepMentalWellness", "homeSafety"],
    defaultExpandedIds: ["dailyRoutine", "sleepMentalWellness", "homeSafety"],
    categories: {
      dailyRoutine: {
        subtitle: "Structured schedules with supportive memory cues",
        points: [
          "Maintain a predictable daily schedule for waking, meals, rest, and familiar activities.",
          "Use large-print wall calendars, labeled checklists, and gentle phone or clock reminders for appointments.",
          "Encourage enjoyable, low-stress mental and social activities without putting pressure on recall.",
        ],
      },
      nutritionHydration: {
        subtitle: "Consistent mealtime cues and accessible hydration",
        points: [
          "Support general balanced-diet habits with simple, familiar, and nourishing meals.",
          "Offer regular hydration reminders and keep a filled water glass or bottle in plain sight.",
          "Keep regular meal times so eating remains a predictable anchor in the daily routine.",
        ],
      },
      physicalActivity: {
        subtitle: "Familiar, low-risk movement and outdoor walks",
        points: [
          "Encourage light, enjoyable movement matched to the individual's comfort and balance.",
          "Take safe, familiar walking routes—ideally accompanied if disorientation in new places is a concern.",
          "Consult a healthcare professional before starting or adjusting physical activity routines.",
        ],
      },
      sleepMentalWellness: {
        subtitle: "Calming evening routines and reassurance",
        points: [
          "Maintain consistent sleep and wake times to reduce daytime fatigue and confusion.",
          "Keep the bedroom peaceful, comfortably warm or cool, and softly lit at night.",
          "Support emotional well-being by validating feelings calmly when mild forgetfulness causes frustration.",
        ],
      },
      homeSafety: {
        subtitle: "Consistent item placement and clutter-free paths",
        points: [
          "Reduce fall hazards by removing loose rugs, trailing wires, and hallway clutter.",
          "Keep essential everyday items—glasses, wallet, keys, and phone—in dedicated, clearly labeled spots.",
          "Improve lighting in entryways, stairs, and bathrooms to prevent shadows and missteps.",
          "Consider gentle check-ins or light supervision during unfamiliar tasks or outings when needed.",
        ],
      },
      caregiverSupport: {
        subtitle: "Patience, dignity, and collaborative independence",
        points: [
          "Communicate patiently using calm tones, clear phrasing, and one question at a time.",
          "Support independence by breaking multi-step tasks into manageable steps rather than taking over.",
          "Encourage regular, comfortable social interactions with trusted family and friends.",
          "Seek professional healthcare and caregiver support resources early to plan calmly together.",
        ],
      },
    },
    caregiverTips: [
      "Give gentle cues rather than quizzing memory (for example, share context naturally instead of asking 'Don't you remember?').",
      "Use a shared visible whiteboard or calendar for the day's plan so everyone stays aligned.",
      "Allow extra time for daily tasks and transitions to keep stress low.",
    ],
    checklistItems: [
      { id: "vm-1", label: "Reviewed today's calendar and reminders together", category: "Daily Routine" },
      { id: "vm-2", label: "Returned keys, glasses, and daily items to their usual spots", category: "Home Safety" },
      { id: "vm-3", label: "Enjoyed balanced meals and regular water breaks", category: "Nutrition & Hydration" },
      { id: "vm-4", label: "Took a safe walk or gentle movement break", category: "Physical Activity" },
      { id: "vm-5", label: "Kept a calm, consistent evening wind-down routine", category: "Sleep & Mental Wellness" },
    ],
  },

  MildDemented: {
    classKey: "MildDemented",
    displayLabel: "Mild Dementia",
    badgeText: "Daily Support & Home Safety Focus",
    accentTone: "blue",
    overviewTitle: "Daily Activity Support, Prescribed-Medication Reminders & Safety",
    overviewSummary:
      "For scans grouped under the Mild Dementia stage, educational guidance highlights structured daily activity support, caregiver-assisted reminders for any clinician-prescribed medicines, and proactive home safety adjustments.",
    emphasisCategories: ["dailyRoutine", "homeSafety", "caregiverSupport"],
    defaultExpandedIds: ["dailyRoutine", "homeSafety", "caregiverSupport"],
    categories: {
      dailyRoutine: {
        subtitle: "Predictable routines, visual cues, and medication reminders",
        points: [
          "Follow a consistent daily sequence for mornings, meals, rest, and evening wind-down.",
          "Use visible calendars, labeled drawers, and structured reminder systems—including caregiver-supported reminders for any medicines prescribed by a clinician.",
          "Include familiar, soothing mental and social activities tailored to current comfort and attention.",
        ],
      },
      nutritionHydration: {
        subtitle: "Simplified mealtime routines and hydration prompts",
        points: [
          "Provide balanced, easy-to-eat meals following general nutritional guidance without overwhelming choices.",
          "Offer regular sips of water or hydrating fluids throughout the day, as thirst cues may be missed.",
          "Keep mealtimes calm, unhurried, and consistently scheduled in a familiar spot.",
        ],
      },
      physicalActivity: {
        subtitle: "Guided, safe movement matched to ability",
        points: [
          "Encourage gentle, structured activity suited to current strength, coordination, and energy.",
          "Favor safe walking on flat, familiar paths with companionship or supervision as needed.",
          "Check with a healthcare professional on safe physical activities and mobility precautions.",
        ],
      },
      sleepMentalWellness: {
        subtitle: "Evening calm and reducing late-day restlessness",
        points: [
          "Keep consistent bedtime and wake-up schedules with natural daylight exposure earlier in the day.",
          "Create a quiet, cozy, low-glare bedroom with soft nightlights for safe orientation.",
          "Support emotional well-being with calm reassurance if confusion or anxiety arises in the late afternoon.",
        ],
      },
      homeSafety: {
        subtitle: "Fall prevention, clear labels, and supportive supervision",
        points: [
          "Remove tripping hazards, secure rugs, and consider grab bars or non-slip mats in bathrooms.",
          "Keep essential items in consistent, clearly marked locations to reduce frustration.",
          "Brighten hallways, doorways, and stairways to improve visibility and depth perception.",
          "Consider appropriate supervision for cooking, appliances, driving, or unfamiliar outings as advised by professionals.",
        ],
      },
      caregiverSupport: {
        subtitle: "Patient communication and shared care coordination",
        points: [
          "Speak calmly at eye level using short, reassuring sentences and gentle visual cues.",
          "Support independence where safe by offering simple two-choice decisions and guided steps.",
          "Maintain meaningful social connection with familiar people in calm, small-group settings.",
          "Connect with healthcare professionals, memory clinics, or caregiver support groups for guidance and respite.",
        ],
      },
    },
    caregiverTips: [
      "Use simple pill organizers or caregiver reminder logs for any medications prescribed by the person's doctor.",
      "Keep background noise (such as loud TVs) low during conversations and meals to reduce sensory overload.",
      "Focus on reassurance and comfort rather than correcting minor memory errors.",
    ],
    checklistItems: [
      { id: "md-1", label: "Followed the structured morning and mealtime schedule", category: "Daily Routine" },
      { id: "md-2", label: "Checked calendar cues and clinician-prescribed medicine reminders", category: "Daily Routine" },
      { id: "md-3", label: "Offered regular hydration and calm, balanced meals", category: "Nutrition & Hydration" },
      { id: "md-4", label: "Verified walkways, lighting, and bathroom safety", category: "Home Safety" },
      { id: "md-5", label: "Included calm social time or gentle supervised walking", category: "Caregiver Support" },
    ],
  },

  ModerateDemented: {
    classKey: "ModerateDemented",
    displayLabel: "Moderate Dementia",
    badgeText: "Caregiver Involvement & Safety Priority",
    accentTone: "lavender",
    overviewTitle: "Dedicated Caregiver Support, Supervision & Fall Prevention",
    overviewSummary:
      "For scans grouped under the Moderate Dementia stage, educational guidance prioritizes active caregiver involvement, supervision where necessary, fall-prevention measures, and gentle hands-on assistance with daily activities.",
    emphasisCategories: ["homeSafety", "caregiverSupport", "dailyRoutine"],
    defaultExpandedIds: ["homeSafety", "caregiverSupport", "dailyRoutine"],
    categories: {
      dailyRoutine: {
        subtitle: "Steady, comforting routines with hands-on assistance",
        points: [
          "Maintain a calm, highly predictable daily rhythm with unhurried transitions between activities.",
          "Manage calendars, appointments, and reminders on the individual's behalf using simple verbal and visual cues.",
          "Provide gentle, familiar sensory, music, or one-on-one social activities matched to energy levels.",
        ],
      },
      nutritionHydration: {
        subtitle: "Supported mealtimes and attentive hydration",
        points: [
          "Serve balanced, easy-to-handle meals in a calm setting with gentle assistance as needed.",
          "Proactively offer small, frequent drinks throughout the day to support hydration.",
          "Encourage regular, unhurried mealtimes and consult a clinician if swallowing or appetite changes occur.",
        ],
      },
      physicalActivity: {
        subtitle: "Assisted movement and gentle mobility support",
        points: [
          "Support safe, low-intensity movement or seated stretching suited to current mobility.",
          "Accompany the individual during short, safe walks on level surfaces to maintain comfort and circulation.",
          "Consult healthcare professionals or physical therapists regarding safe mobility and transfer support.",
        ],
      },
      sleepMentalWellness: {
        subtitle: "Soothing sleep environment and emotional reassurance",
        points: [
          "Keep steady daytime light exposure and a predictable, soothing bedtime routine.",
          "Ensure a quiet, comfortable bedroom with gentle night lighting to ease nighttime disorientation.",
          "Support emotional well-being through calm presence, reassuring touch, and familiar comforting routines.",
        ],
      },
      homeSafety: {
        subtitle: "Fall prevention, environmental safeguards, and supervision",
        points: [
          "Minimize fall risks with clear paths, non-slip surfaces, grab bars, and sturdy seating.",
          "Keep everyday items in consistent places while safely securing appliances, sharp objects, and hazards.",
          "Maintain bright, even lighting across bedrooms, hallways, and bathrooms to reduce shadows.",
          "Provide consistent supervision where necessary for bathing, cooking, wandering prevention, and daily living tasks.",
        ],
      },
      caregiverSupport: {
        subtitle: "Compassionate care, assistance, and respite resources",
        points: [
          "Communicate slowly and warmly using simple phrases, calm body language, and patient reassurance.",
          "Preserve dignity and remaining independence by offering step-by-step guidance alongside hands-on help.",
          "Maintain gentle social connection through calm family visits, familiar music, or photos.",
          "Seek professional medical, nursing, respite, and community caregiver support to protect caregiver well-being.",
        ],
      },
    },
    caregiverTips: [
      "Assist calmly one step at a time during dressing, grooming, and meals while explaining each step gently.",
      "Share caregiving responsibilities with family members or professional respite services so caregivers can rest.",
      "Keep emergency contacts and clinician-prescribed care instructions organized in one easy-to-reach folder.",
    ],
    checklistItems: [
      { id: "mod-1", label: "Provided calm, step-by-step assistance with daily routines", category: "Daily Routine" },
      { id: "mod-2", label: "Checked fall hazards, lighting, and supervision needs", category: "Home Safety" },
      { id: "mod-3", label: "Offered regular hydration and unhurried mealtime support", category: "Nutrition & Hydration" },
      { id: "mod-4", label: "Supported gentle assisted walking or comfortable movement", category: "Physical Activity" },
      { id: "mod-5", label: "Checked caregiver support, rest, and soothing evening comfort", category: "Caregiver Support" },
    ],
  },
};

export function getGuidanceForClass(predictedClass) {
  return STAGE_GUIDANCE_BY_CLASS[predictedClass] || null;
}
