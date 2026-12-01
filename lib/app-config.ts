// *** Configurable variables for the app ***
// This file contains all the user-editable configuration values that can be updated when customizing the chatbot app.

export const APP_CONFIG = {
  // UPDATE: Set to the welcome message for the chatbot
  WELCOME_MESSAGE: "\"Hello! I am an AI; feel free to ask for any details regarding Pi Network (สวัสดีครับ! ผม AI สอบถามได้ทุกรายละเอียด Pi Network  ยินดีให้บริการข้อมูลที่ถูกต้อง เพื่อทุกท่าน)\"",

  // UPDATE: Set to the name of the chatbot app
  NAME: "PiFixs",

  // UPDATE: Set to the description of the chatbot app
  DESCRIPTION: "The app's primary function should be designed to **create utility for Pi** and **meet the needs of users (หน้าที่หลักของ App ควรถูกออกแบบมาเพื่อ **สร้าง Utility ให้ Pi** และ **ตอบโจทย์ผู้ใช้ (Pioneer)",
} as const;

// Colors Configuration - UPDATE THESE VALUES BASED ON USER DESIGN PREFERENCES
export const COLORS = {
  // UPDATE: Set to the background color (hex format)
  BACKGROUND: "#ffffff",

  // UPDATE: Set to the primary color for buttons, links, etc. (hex format)
  PRIMARY: "#0000ff",
} as const;
