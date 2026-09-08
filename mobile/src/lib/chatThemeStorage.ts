import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================================
// STORAGE KEYS
// ============================================================
// These keys are used to save customization separately
// for every conversation.

const CHAT_THEME_PREFIX =
  "quickchat_chat_theme_";

const CHAT_WALLPAPER_PREFIX =
  "quickchat_chat_wallpaper_";


// ============================================================
// CHAT COLOR
// ============================================================

// Save the selected chat bubble color for one person.
export const saveChatTheme = async (
  userId: string,
  theme: string
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      `${CHAT_THEME_PREFIX}${userId}`,
      theme
    );

    console.log(
      "CHAT THEME SAVED:",
      userId,
      theme
    );
  } catch (error) {
    console.log(
      "SAVE CHAT THEME ERROR:",
      error
    );
  }
};


// Get the saved chat bubble color.
export const getChatTheme = async (
  userId: string
): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(
      `${CHAT_THEME_PREFIX}${userId}`
    );
  } catch (error) {
    console.log(
      "GET CHAT THEME ERROR:",
      error
    );

    return null;
  }
};


// ============================================================
// CHAT WALLPAPER
// ============================================================

// Wallpaper can be either:
//
// 1. A built-in wallpaper
// 2. An image selected from the gallery
//
// We save both type and value so that the app knows
// how to display the saved wallpaper later.

export type SavedWallpaper = {
  type: "preset" | "gallery";
  value: string;
};


// Save wallpaper for one particular conversation.
export const saveChatWallpaper = async (
  userId: string,
  wallpaper: SavedWallpaper
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      `${CHAT_WALLPAPER_PREFIX}${userId}`,
      JSON.stringify(wallpaper)
    );

    console.log(
      "CHAT WALLPAPER SAVED:",
      userId,
      wallpaper
    );
  } catch (error) {
    console.log(
      "SAVE CHAT WALLPAPER ERROR:",
      error
    );
  }
};


// Load the wallpaper saved for this conversation.
export const getChatWallpaper = async (
  userId: string
): Promise<SavedWallpaper | null> => {
  try {
    const savedWallpaper =
      await AsyncStorage.getItem(
        `${CHAT_WALLPAPER_PREFIX}${userId}`
      );

    if (!savedWallpaper) {
      return null;
    }

    return JSON.parse(
      savedWallpaper
    ) as SavedWallpaper;

  } catch (error) {
    console.log(
      "GET CHAT WALLPAPER ERROR:",
      error
    );

    return null;
  }
};


// ============================================================
// RESET WALLPAPER
// ============================================================

// This removes the custom wallpaper completely.
// After removing it, the conversation uses the default
// app background again.

export const removeChatWallpaper = async (
  userId: string
): Promise<void> => {
  try {
    await AsyncStorage.removeItem(
      `${CHAT_WALLPAPER_PREFIX}${userId}`
    );

    console.log(
      "CHAT WALLPAPER REMOVED:",
      userId
    );

  } catch (error) {
    console.log(
      "REMOVE CHAT WALLPAPER ERROR:",
      error
    );
  }
};