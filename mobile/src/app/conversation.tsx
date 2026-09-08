// ============================================================
// IMPORTS
// ============================================================

import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Modal,
  useWindowDimensions,
} from "react-native";

import {
  useLocalSearchParams,
  router,
} from "expo-router";

import { useClerkAxios } from "../lib/clerkAxios";

import { useAuth } from "@clerk/expo";

import {
  useEffect,
  useState,
  useRef,
} from "react";

import * as ImagePicker from "expo-image-picker";

import {
  VideoView,
  useVideoPlayer,
} from "expo-video";

import socket from "../lib/socket";

import { EmojiKeyboard } from "rn-emoji-keyboard";

import { useTheme } from "@/hooks/use-theme";

import {
  LinearGradient,
} from "expo-linear-gradient";

import {
  saveChatTheme,
  getChatTheme,
  saveChatWallpaper,
  getChatWallpaper,
  removeChatWallpaper,
  SavedWallpaper,
} from "../lib/chatThemeStorage";


// ============================================================
// VIDEO COMPONENT
// ============================================================

function ChatVideo({
  videoUrl,
  fullScreen = false,
}: {
  videoUrl: string;
  fullScreen?: boolean;
}) {

  const player = useVideoPlayer(
    videoUrl,
    (player) => {
      player.loop = false;
    }
  );

  return (
    <View
      style={{
        width: fullScreen ? "100%" : 230,
        height: fullScreen ? "100%" : 180,
        borderRadius: fullScreen ? 0 : 14,
        overflow: "hidden",
        backgroundColor: "black",
      }}
    >
      <VideoView
        player={player}
        style={{
          width: "100%",
          height: "100%",
        }}
        nativeControls
        contentFit="contain"
      />
    </View>
  );
}


// ============================================================
// CHAT COLORS
// ============================================================

// These colors ONLY control:
// 1. Our message bubbles
// 2. Send button

const chatThemes = {
  blue: "#2563EB",
  purple: "#9333EA",
  pink: "#EC4899",
  red: "#DC2626",
  orange: "#EA580C",
  yellow: "#EAB308",
  green: "#16A34A",
  cyan: "#0891B2",
};

type ChatTheme =
  keyof typeof chatThemes;


// ============================================================
// BUILT-IN WALLPAPERS
// ============================================================

const chatWallpapers = {
  midnight: ["#020617", "#172554"],
  purple: ["#1E1033", "#4C1D95"],
  sunset: ["#431407", "#9A3412"],
  ocean: ["#082F49", "#155E75"],
  forest: ["#052E16", "#166534"],
  rose: ["#500724", "#9D174D"],
  violet: ["#2E1065", "#7E22CE"],
};

type ChatWallpaper =
  keyof typeof chatWallpapers;


// ============================================================
// MAIN CONVERSATION
// ============================================================

export default function Conversation() {

  // ==========================================================
  // CHAT USER
  // ==========================================================

  const {
    userId,
    name,
    profilePic,
    isOnline: initialOnline,
  } = useLocalSearchParams();


  // ==========================================================
  // GLOBAL THEME
  // ==========================================================

  const {
    themeMode,
    ...theme
  } = useTheme();


  // ==========================================================
  // CHAT COLOR
  // ==========================================================

  const [chatTheme, setChatTheme] =
    useState<ChatTheme>("blue");


  // ==========================================================
  // WALLPAPER
  // ==========================================================

  const [chatWallpaper, setChatWallpaper] =
    useState<SavedWallpaper>({
      type: "preset",
      value: "midnight",
    });


  // ==========================================================
  // THEME LOADING
  // ==========================================================

  const [themeLoaded, setThemeLoaded] =
    useState(false);


  // ==========================================================
  // CUSTOMIZATION MENU
  // ==========================================================

  const [showChatThemes, setShowChatThemes] =
    useState(false);


  // ==========================================================
  // SCREEN SIZE
  // ==========================================================

  const {
    width: screenWidth,
  } = useWindowDimensions();

  const isMobile =
    screenWidth < 500;


  // ==========================================================
  // MEDIA SIZE
  // ==========================================================

  const bubbleMaxWidth =
    isMobile
      ? screenWidth * 0.86
      : screenWidth * 0.78;

  const mediaWidth =
    Math.min(
      230,
      bubbleMaxWidth - 12
    );

  const mediaHeight =
    mediaWidth;

  const videoWidth =
    Math.min(
      230,
      bubbleMaxWidth - 12
    );

  const videoHeight =
    videoWidth * 0.68;


  // ==========================================================
  // CHAT STATES
  // ==========================================================

  const [isUserOnline, setIsUserOnline] =
    useState(
      initialOnline === "true"
    );

  const [isTyping, setIsTyping] =
    useState(false);

  const [messages, setMessages] =
    useState<any[]>([]);

  const [text, setText] =
    useState("");

  const [sendingMedia, setSendingMedia] =
    useState(false);


  // ==========================================================
  // EMOJI
  // ==========================================================

  const [showEmojiPicker, setShowEmojiPicker] =
    useState(false);


  // ==========================================================
  // FULLSCREEN IMAGE
  // ==========================================================

  const [fullScreenImage, setFullScreenImage] =
    useState<string | null>(null);


  // ==========================================================
  // FULLSCREEN VIDEO
  // ==========================================================

  const [fullScreenVideo, setFullScreenVideo] =
    useState<string | null>(null);


  // ==========================================================
  // TYPING TIMER
  // ==========================================================

  const typingTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );


  // ==========================================================
  // CLERK + AXIOS
  // ==========================================================

  const {
    userId: myUserId,
  } = useAuth();

  const axios =
    useClerkAxios();


  // ==========================================================
  // SELECTED CHAT COLOR
  // ==========================================================

  const selectedChatTheme =
    chatThemes[chatTheme];


  // ==========================================================
  // WALLPAPER TEXT COLORS
  // ==========================================================

  // The wallpaper is now behind the entire screen.
  //
  // We use white text over a dark transparent overlay.
  // This keeps the header and input readable even when
  // the selected wallpaper contains different colors.

  const wallpaperText =
    "#FFFFFF";

  const wallpaperSecondaryText =
    "rgba(255,255,255,0.75)";


  // ==========================================================
  // WALLPAPER OVERLAY
  // ==========================================================

  // Preset wallpapers are already dark.
  //
  // Gallery wallpapers can be anything, so the overlay
  // makes them slightly darker for better contrast.

  const wallpaperOverlay =
    chatWallpaper.type === "gallery"
      ? "rgba(0,0,0,0.38)"
      : "rgba(0,0,0,0.12)";


  // ==========================================================
  // LOAD SAVED CUSTOMIZATION
  // ==========================================================

  useEffect(() => {

    if (
      !userId ||
      typeof userId !== "string"
    ) {
      return;
    }

    const loadCustomization =
      async () => {

        try {

          // Load saved bubble color.
          const savedTheme =
            await getChatTheme(
              userId
            );

          if (
            savedTheme &&
            savedTheme in chatThemes
          ) {

            setChatTheme(
              savedTheme as ChatTheme
            );
          }


          // Load saved wallpaper.
          const savedWallpaper =
            await getChatWallpaper(
              userId
            );

          if (
            savedWallpaper &&
            (
              savedWallpaper.type ===
                "gallery" ||
              (
                savedWallpaper.type ===
                  "preset" &&
                savedWallpaper.value in
                  chatWallpapers
              )
            )
          ) {

            setChatWallpaper(
              savedWallpaper
            );
          }

        } catch (error) {

          console.log(
            "LOAD CHAT CUSTOMIZATION ERROR:",
            error
          );

        } finally {

          setThemeLoaded(true);
        }
      };

    loadCustomization();

  }, [userId]);


  // ==========================================================
  // GET OLD MESSAGES
  // ==========================================================

  useEffect(() => {

    if (!userId) return;

    axios
      .get(
        `/messages/${userId}`
      )
      .then((res) => {

        setMessages(
          res.data
        );

      })
      .catch((error) => {

        console.log(
          "MESSAGE ERROR:",
          error.response?.data ||
            error.message
        );

      });

  }, [userId]);


  // ==========================================================
  // SOCKET CONNECTION
  // ==========================================================

  useEffect(() => {

    if (
      !myUserId ||
      !userId
    ) {
      return;
    }

    socket.io.opts.query = {
      userId: myUserId,
    };

    socket.connect();


    // Online / offline
    socket.on(
      "getOnlineUsers",
      (onlineUsers) => {

        setIsUserOnline(
          onlineUsers.includes(
            userId
          )
        );
      }
    );


    // Someone started typing.
    socket.on(
      "userTyping",
      ({
        userId: typingUserId,
      }) => {

        if (
          typingUserId === userId
        ) {

          setIsTyping(true);
        }
      }
    );


    // Someone stopped typing.
    socket.on(
      "userStopTyping",
      ({
        userId: typingUserId,
      }) => {

        if (
          typingUserId === userId
        ) {

          setIsTyping(false);
        }
      }
    );


    // New incoming message.
    socket.on(
      "newMessage",
      (message) => {

        if (
          message.senderId ===
          userId
        ) {

          setMessages(
            (prev) => [
              ...prev,
              message,
            ]
          );
        }
      }
    );


    return () => {

      socket.off(
        "getOnlineUsers"
      );

      socket.off(
        "userTyping"
      );

      socket.off(
        "userStopTyping"
      );

      socket.off(
        "newMessage"
      );

      socket.disconnect();
    };

  }, [
    myUserId,
    userId,
  ]);


  // ==========================================================
  // CLEAN TYPING TIMER
  // ==========================================================

  useEffect(() => {

    return () => {

      if (
        typingTimeoutRef.current
      ) {

        clearTimeout(
          typingTimeoutRef.current
        );
      }
    };

  }, []);


  // ==========================================================
  // HANDLE TYPING
  // ==========================================================

  const handleTyping = (
    value: string
  ) => {

    setText(value);

    if (!userId) return;


    if (
      typingTimeoutRef.current
    ) {

      clearTimeout(
        typingTimeoutRef.current
      );
    }


    if (
      value.trim().length > 0
    ) {

      socket.emit(
        "typing",
        {
          receiverId:
            userId,
        }
      );


      typingTimeoutRef.current =
        setTimeout(() => {

          socket.emit(
            "stopTyping",
            {
              receiverId:
                userId,
            }
          );

        }, 1200);

    } else {

      socket.emit(
        "stopTyping",
        {
          receiverId:
            userId,
        }
      );
    }
  };


  // ==========================================================
  // SEND TEXT
  // ==========================================================

  const sendMessage =
    async () => {

      if (
        !text.trim() ||
        !userId
      ) {
        return;
      }

      try {

        const res =
          await axios.post(
            `/messages/send/${userId}`,
            {
              text:
                text.trim(),
            }
          );


        setMessages(
          (prev) => [
            ...prev,
            res.data,
          ]
        );


        setText("");


        setShowEmojiPicker(
          false
        );


        if (
          typingTimeoutRef.current
        ) {

          clearTimeout(
            typingTimeoutRef.current
          );
        }


        socket.emit(
          "stopTyping",
          {
            receiverId:
              userId,
          }
        );

      } catch (error: any) {

        console.log(
          "SEND ERROR:",
          error.response?.data ||
            error.message
        );
      }
    };


  // ==========================================================
  // PICK IMAGE / VIDEO
  // ==========================================================

  const pickMedia =
    async () => {

      if (!userId) return;

      try {

        const permission =
          await ImagePicker
            .requestMediaLibraryPermissionsAsync();


        if (
          !permission.granted
        ) {

          console.log(
            "MEDIA PERMISSION DENIED"
          );

          return;
        }


        const result =
          await ImagePicker
            .launchImageLibraryAsync({
              mediaTypes: [
                "images",
                "videos",
              ],

              allowsEditing:
                false,

              quality: 0.8,
            });


        if (
          result.canceled
        ) {

          console.log(
            "MEDIA PICKER CANCELLED"
          );

          return;
        }


        const asset =
          result.assets[0];


        if (!asset?.uri) {

          console.log(
            "NO MEDIA URI"
          );

          return;
        }


        setSendingMedia(
          true
        );


        const isVideo =
          asset.type ===
          "video";


        const fileName =
          asset.fileName ||
          `media-${Date.now()}.${
            isVideo
              ? "mp4"
              : "jpg"
          }`;


        const mimeType =
          asset.mimeType ||
          (
            isVideo
              ? "video/mp4"
              : "image/jpeg"
          );


        const formData =
          new FormData();


        if (
          Platform.OS === "web"
        ) {

          const response =
            await fetch(
              asset.uri
            );


          if (
            !response.ok
          ) {

            throw new Error(
              "Could not read selected media"
            );
          }


          const blob =
            await response.blob();


          formData.append(
            "media",
            blob,
            fileName
          );

        } else {

          formData.append(
            "media",
            {
              uri:
                asset.uri,

              name:
                fileName,

              type:
                mimeType,
            } as any
          );
        }


        const res =
          await axios.post(
            `/messages/send/${userId}`,
            formData
          );


        setMessages(
          (prev) => [
            ...prev,
            res.data,
          ]
        );

      } catch (error: any) {

        console.log(
          "MEDIA SEND ERROR:",
          error.response?.data ||
            error.message
        );

      } finally {

        setSendingMedia(
          false
        );
      }
    };


  // ==========================================================
  // PICK WALLPAPER FROM GALLERY
  // ==========================================================

  const pickWallpaper =
    async () => {

      if (
        !userId ||
        typeof userId !== "string"
      ) {
        return;
      }

      try {

        const permission =
          await ImagePicker
            .requestMediaLibraryPermissionsAsync();


        if (
          !permission.granted
        ) {

          console.log(
            "WALLPAPER PERMISSION DENIED"
          );

          return;
        }


        const result =
          await ImagePicker
            .launchImageLibraryAsync({
              mediaTypes: [
                "images",
              ],

              allowsEditing:
                true,

              aspect: [
                9,
                16,
              ],

              quality: 0.8,
            });


        if (
          result.canceled
        ) {

          console.log(
            "WALLPAPER PICKER CANCELLED"
          );

          return;
        }


        const asset =
          result.assets[0];


        if (!asset?.uri) {

          console.log(
            "NO WALLPAPER URI"
          );

          return;
        }


        const wallpaper:
          SavedWallpaper =
        {
          type:
            "gallery",

          value:
            asset.uri,
        };


        setChatWallpaper(
          wallpaper
        );


        await saveChatWallpaper(
          userId,
          wallpaper
        );


        setShowChatThemes(
          false
        );

      } catch (error) {

        console.log(
          "WALLPAPER PICKER ERROR:",
          error
        );
      }
    };


  // ==========================================================
  // RESET WALLPAPER
  // ==========================================================

  const resetWallpaper =
    async () => {

      if (
        !userId ||
        typeof userId !== "string"
      ) {
        return;
      }

      try {

        await removeChatWallpaper(
          userId
        );


        // Keep the original default wallpaper.
        setChatWallpaper({
          type:
            "preset",

          value:
            "midnight",
        });

      } catch (error) {

        console.log(
          "RESET WALLPAPER ERROR:",
          error
        );
      }
    };


  // ==========================================================
  // LOADING
  // ==========================================================

  if (!themeLoaded) {

    return (
      <View
        style={{
          flex: 1,

          backgroundColor:
            theme.background,

          justifyContent:
            "center",

          alignItems:
            "center",
        }}
      >

        <Text
          style={{
            color:
              theme.text,
          }}
        >
          Loading...
        </Text>

      </View>
    );
  }


  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (

    <KeyboardAvoidingView
      style={{
        flex: 1,
        width: "100%",
        backgroundColor: "#020617",
      }}

      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >


      {/* ====================================================
          FULL SCREEN WALLPAPER
          ==================================================== */}

      {chatWallpaper.type ===
        "preset" && (

        <LinearGradient
          colors={
            chatWallpapers[
              chatWallpaper.value as
                ChatWallpaper
            ] as [
              string,
              string
            ]
          }

          style={{
            position:
              "absolute",

            top:
              0,

            left:
              0,

            right:
              0,

            bottom:
              0,
          }}
        />

      )}


      {/* ====================================================
          GALLERY WALLPAPER
          ==================================================== */}

      {chatWallpaper.type ===
        "gallery" && (

        <Image
          source={{
            uri:
              chatWallpaper.value,
          }}

          resizeMode="cover"

          style={{
            position:
              "absolute",

            top:
              0,

            left:
              0,

            right:
              0,

            bottom:
              0,

            width:
              "100%",

            height:
              "100%",
          }}
        />

      )}


      {/* ====================================================
          GLOBAL WALLPAPER CONTRAST OVERLAY
          ==================================================== */}

      <View
        pointerEvents="none"

        style={{
          position:
            "absolute",

          top:
            0,

          left:
            0,

          right:
            0,

          bottom:
            0,

          backgroundColor:
            wallpaperOverlay,
        }}
      />


      {/* ====================================================
          HEADER
          ==================================================== */}

      <View
        style={{
          width:
            "100%",

          flexDirection:
            "row",

          alignItems:
            "center",

          paddingHorizontal:
            isMobile
              ? 12
              : 18,

          paddingTop:
            55,

          paddingBottom:
            16,

          // ==================================================
          // IMPORTANT
          // ==================================================
          //
          // HEADER IS NOW TRANSPARENT.
          //
          // Wallpaper from the parent is visible behind it.

          backgroundColor:
            "rgba(0,0,0,0.18)",

          borderBottomWidth:
            1,

          borderBottomColor:
            "rgba(255,255,255,0.15)",

          position:
            "relative",

          zIndex:
            50,
        }}
      >


        {/* ==================================================
            BACK BUTTON
            ================================================== */}

        <TouchableOpacity
          onPress={() =>
            router.replace(
              "/chat"
            )
          }

          style={{
            width:
              isMobile
                ? 38
                : 42,

            height:
              isMobile
                ? 38
                : 42,

            borderRadius:
              isMobile
                ? 19
                : 21,

            backgroundColor:
              "rgba(255,255,255,0.16)",

            justifyContent:
              "center",

            alignItems:
              "center",

            borderWidth:
              1,

            borderColor:
              "rgba(255,255,255,0.18)",
          }}
        >

          <Text
            style={{
              color:
                wallpaperText,

              fontSize:
                isMobile
                  ? 23
                  : 25,
            }}
          >
            ‹
          </Text>

        </TouchableOpacity>


        {/* ==================================================
            PROFILE IMAGE
            ================================================== */}

        <View
          style={{
            marginLeft:
              isMobile
                ? 8
                : 12,
          }}
        >

          <Image
            source={{
              uri:
                typeof profilePic ===
                "string"
                  ? profilePic
                  : "https://via.placeholder.com/100",
            }}

            style={{
              width:
                isMobile
                  ? 42
                  : 46,

              height:
                isMobile
                  ? 42
                  : 46,

              borderRadius:
                isMobile
                  ? 21
                  : 23,

              borderWidth:
                2,

              borderColor:
                "rgba(255,255,255,0.65)",
            }}
          />


          {/* Online dot */}

          <View
            style={{
              position:
                "absolute",

              right:
                0,

              bottom:
                0,

              width:
                12,

              height:
                12,

              borderRadius:
                6,

              backgroundColor:
                isUserOnline
                  ? "#22C55E"
                  : "#9CA3AF",

              borderWidth:
                2,

              borderColor:
                "rgba(0,0,0,0.45)",
            }}
          />

        </View>


        {/* ==================================================
            NAME + STATUS
            ================================================== */}

        <View
          style={{
            marginLeft:
              isMobile
                ? 8
                : 12,

            flex:
              1,

            minWidth:
              0,
          }}
        >

          <Text
            numberOfLines={
              1
            }

            ellipsizeMode="tail"

            style={{
              color:
                wallpaperText,

              fontSize:
                isMobile
                  ? 16
                  : 18,

              fontWeight:
                "700",

              textShadowColor:
                "rgba(0,0,0,0.45)",

              textShadowOffset:
                {
                  width: 0,
                  height: 1,
                },

              textShadowRadius:
                3,
            }}
          >
            {name}
          </Text>


          <Text
            style={{
              color:
                isUserOnline
                  ? "#86EFAC"
                  : wallpaperSecondaryText,

              fontSize:
                isMobile
                  ? 12
                  : 13,

              marginTop:
                2,

              textShadowColor:
                "rgba(0,0,0,0.45)",

              textShadowOffset:
                {
                  width: 0,
                  height: 1,
                },

              textShadowRadius:
                2,
            }}
          >
            ●{" "}
            {
              isUserOnline
                ? "Online"
                : "Offline"
            }
          </Text>

        </View>


        {/* ==================================================
            CUSTOMIZATION BUTTON
            ================================================== */}

        <TouchableOpacity
          onPress={() =>
            setShowChatThemes(
              (prev) =>
                !prev
            )
          }

          activeOpacity={
            0.7
          }

          style={{
            width:
              42,

            height:
              42,

            borderRadius:
              10,

            backgroundColor:
              "rgba(255,255,255,0.16)",

            justifyContent:
              "center",

            alignItems:
              "center",

            marginLeft:
              8,

            borderWidth:
              1,

            borderColor:
              "rgba(255,255,255,0.18)",
          }}
        >

          <Text
            style={{
              fontSize:
                19,
            }}
          >
            🎨
          </Text>

        </TouchableOpacity>


        {/* ==================================================
            CUSTOMIZATION MENU
            ================================================== */}

        {showChatThemes && (

          <View
            style={{
              position:
                "absolute",

              top:
                105,

              right:
                isMobile
                  ? 12
                  : 18,

              width:
                235,

              padding:
                14,

              borderRadius:
                16,

              backgroundColor:
                theme.backgroundElement,

              borderWidth:
                1,

              borderColor:
                theme.backgroundSelected,

              zIndex:
                100,

              elevation:
                8,

              shadowOpacity:
                0.2,

              shadowRadius:
                10,
            }}
          >


            {/* ==================================================
                CHAT COLOR
                ================================================== */}

            <Text
              style={{
                color:
                  theme.text,

                fontSize:
                  13,

                fontWeight:
                  "700",

                marginBottom:
                  10,
              }}
            >
              Chat Color
            </Text>


            <View
              style={{
                flexDirection:
                  "row",

                flexWrap:
                  "wrap",

                gap:
                  10,

                marginBottom:
                  18,
              }}
            >

              {(
                Object.keys(
                  chatThemes
                ) as ChatTheme[]
              ).map(
                (key) => {

                  const selected =
                    chatTheme ===
                    key;

                  return (

                    <TouchableOpacity
                      key={
                        key
                      }

                      onPress={
                        async () => {

                          setChatTheme(
                            key
                          );

                          if (
                            typeof userId ===
                            "string"
                          ) {

                            await saveChatTheme(
                              userId,
                              key
                            );
                          }
                        }
                      }

                      activeOpacity={
                        0.7
                      }

                      style={{
                        width:
                          30,

                        height:
                          30,

                        borderRadius:
                          15,

                        backgroundColor:
                          chatThemes[
                            key
                          ],

                        justifyContent:
                          "center",

                        alignItems:
                          "center",

                        borderWidth:
                          selected
                            ? 3
                            : 0,

                        borderColor:
                          theme.text,
                      }}
                    >

                      {selected && (

                        <Text
                          style={{
                            color:
                              "#FFFFFF",

                            fontSize:
                              14,

                            fontWeight:
                              "bold",
                          }}
                        >
                          ✓
                        </Text>

                      )}

                    </TouchableOpacity>
                  );
                }
              )}

            </View>


            {/* ==================================================
                WALLPAPER
                ================================================== */}

            <Text
              style={{
                color:
                  theme.text,

                fontSize:
                  13,

                fontWeight:
                  "700",

                marginBottom:
                  10,
              }}
            >
              Wallpaper
            </Text>


            {/* PRESET WALLPAPERS */}

            <View
              style={{
                flexDirection:
                  "row",

                flexWrap:
                  "wrap",

                gap:
                  10,

                marginBottom:
                  14,
              }}
            >

              {(
                Object.keys(
                  chatWallpapers
                ) as ChatWallpaper[]
              ).map(
                (key) => {

                  const selected =
                    chatWallpaper.type ===
                      "preset" &&
                    chatWallpaper.value ===
                      key;

                  const colors =
                    chatWallpapers[
                      key
                    ];

                  return (

                    <TouchableOpacity
                      key={
                        key
                      }

                      onPress={
                        async () => {

                          const wallpaper:
                            SavedWallpaper =
                          {
                            type:
                              "preset",

                            value:
                              key,
                          };


                          setChatWallpaper(
                            wallpaper
                          );


                          if (
                            typeof userId ===
                            "string"
                          ) {

                            await saveChatWallpaper(
                              userId,
                              wallpaper
                            );
                          }
                        }
                      }

                      activeOpacity={
                        0.7
                      }

                      style={{
                        width:
                          40,

                        height:
                          40,

                        borderRadius:
                          10,

                        overflow:
                          "hidden",

                        borderWidth:
                          selected
                            ? 3
                            : 0,

                        borderColor:
                          theme.text,
                      }}
                    >

                      <LinearGradient
                        colors={
                          colors as [
                            string,
                            string
                          ]
                        }

                        style={{
                          flex:
                            1,

                          justifyContent:
                            "center",

                          alignItems:
                            "center",
                        }}
                      >

                        {selected && (

                          <Text
                            style={{
                              color:
                                "#FFFFFF",

                              fontSize:
                                17,

                              fontWeight:
                                "bold",
                            }}
                          >
                            ✓
                          </Text>

                        )}

                      </LinearGradient>

                    </TouchableOpacity>
                  );
                }
              )}

            </View>


            {/* GALLERY */}

            <TouchableOpacity
              onPress={
                pickWallpaper
              }

              activeOpacity={
                0.7
              }

              style={{
                height:
                  42,

                borderRadius:
                  10,

                backgroundColor:
                  theme.backgroundSelected,

                justifyContent:
                  "center",

                alignItems:
                  "center",

                marginBottom:
                  8,
              }}
            >

              <Text
                style={{
                  color:
                    theme.text,

                  fontSize:
                    13,

                  fontWeight:
                    "600",
                }}
              >
                🖼️ Choose from Gallery
              </Text>

            </TouchableOpacity>


            {/* RESET */}

            <TouchableOpacity
              onPress={
                resetWallpaper
              }

              activeOpacity={
                0.7
              }

              style={{
                height:
                  38,

                borderRadius:
                  10,

                justifyContent:
                  "center",

                alignItems:
                  "center",
              }}
            >

              <Text
                style={{
                  color:
                    theme.textSecondary,

                  fontSize:
                    12,

                  fontWeight:
                    "600",
                }}
              >
                Reset Wallpaper
              </Text>

            </TouchableOpacity>

          </View>

        )}

      </View>


      {/* ======================================================
          CHAT AREA
          ====================================================== */}

      <View
        style={{
          flex:
            1,

          width:
            "100%",

          overflow:
            "hidden",

          // IMPORTANT:
          // Transparent so the FULL SCREEN wallpaper
          // remains visible here.

          backgroundColor:
            "transparent",

          position:
            "relative",
        }}
      >


        {/* ====================================================
            MESSAGE LIST
            ==================================================== */}

        <FlatList
          data={
            messages
          }

          keyExtractor={(
            item,
            index
          ) =>
            item._id ||
            index.toString()
          }

          style={{
            flex:
              1,

            width:
              "100%",

            backgroundColor:
              "transparent",
          }}

          contentContainerStyle={{
            paddingHorizontal:
              isMobile
                ? 10
                : 16,

            paddingVertical:
              20,

            alignSelf:
              "stretch",

            flexGrow:
              1,
          }}

          showsVerticalScrollIndicator={
            false
          }


          // ==================================================
          // MESSAGE
          // ==================================================

          renderItem={({
            item,
          }) => {

            const isMine =
              item.senderId !==
              userId;


            const imageUrl =
              typeof item.image ===
              "string"
                ? item.image
                : null;


            const videoUrl =
              typeof item.video ===
              "string"
                ? item.video
                : null;


            return (

              <View
                style={{
                  width:
                    "100%",

                  alignItems:
                    isMine
                      ? "flex-end"
                      : "flex-start",

                  marginBottom:
                    12,
                }}
              >

                <View
                  style={{
                    // Our bubble = selected chat color.
                    //
                    // Incoming bubble = translucent dark/light
                    // bubble so wallpaper remains visible.

                    backgroundColor:
                      isMine
                        ? selectedChatTheme
                        : "rgba(255,255,255,0.16)",

                    paddingHorizontal:
                      imageUrl ||
                      videoUrl
                        ? 6
                        : isMobile
                          ? 12
                          : 15,

                    paddingVertical:
                      imageUrl ||
                      videoUrl
                        ? 6
                        : isMobile
                          ? 9
                          : 11,

                    borderRadius:
                      18,

                    maxWidth:
                      isMobile
                        ? "86%"
                        : "78%",

                    minWidth:
                      0,

                    overflow:
                      "hidden",

                    borderWidth:
                      isMine
                        ? 0
                        : 1,

                    borderColor:
                      "rgba(255,255,255,0.14)",
                  }}
                >


                  {/* ==================================================
                      IMAGE
                      ================================================== */}

                  {imageUrl && (

                    <TouchableOpacity
                      activeOpacity={
                        0.9
                      }

                      onPress={() =>
                        setFullScreenImage(
                          imageUrl
                        )
                      }

                      style={{
                        width:
                          mediaWidth,

                        maxWidth:
                          "100%",
                      }}
                    >

                      <Image
                        source={{
                          uri:
                            imageUrl,
                        }}

                        style={{
                          width:
                            mediaWidth,

                          height:
                            mediaHeight,

                          maxWidth:
                            "100%",

                          borderRadius:
                            14,

                          backgroundColor:
                            theme.backgroundSelected,
                        }}

                        resizeMode="cover"
                      />

                    </TouchableOpacity>

                  )}


                  {/* ==================================================
                      VIDEO
                      ================================================== */}

                  {videoUrl && (

                    <TouchableOpacity
                      activeOpacity={
                        0.9
                      }

                      onPress={() =>
                        setFullScreenVideo(
                          videoUrl
                        )
                      }

                      style={{
                        width:
                          videoWidth,

                        maxWidth:
                          "100%",
                      }}
                    >

                      <View
                        style={{
                          width:
                            videoWidth,

                          height:
                            videoHeight,

                          maxWidth:
                            "100%",

                          borderRadius:
                            14,

                          backgroundColor:
                            theme.backgroundSelected,

                          justifyContent:
                            "center",

                          alignItems:
                            "center",
                        }}
                      >

                        <View
                          style={{
                            width:
                              isMobile
                                ? 48
                                : 58,

                            height:
                              isMobile
                                ? 48
                                : 58,

                            borderRadius:
                              isMobile
                                ? 24
                                : 29,

                            backgroundColor:
                              "rgba(0,0,0,0.65)",

                            justifyContent:
                              "center",

                            alignItems:
                              "center",
                          }}
                        >

                          <Text
                            style={{
                              color:
                                "#FFFFFF",

                              fontSize:
                                isMobile
                                  ? 22
                                  : 27,

                              marginLeft:
                                3,
                            }}
                          >
                            ▶
                          </Text>

                        </View>


                        <Text
                          style={{
                            color:
                              "#FFFFFF",

                            marginTop:
                              8,

                            fontSize:
                              isMobile
                                ? 12
                                : 13,
                          }}
                        >
                          Tap to play
                        </Text>

                      </View>

                    </TouchableOpacity>

                  )}


                  {/* ==================================================
                      TEXT
                      ================================================== */}

                  {item.text && (

                    <Text
                      style={{
                        color:
                          isMine
                            ? "#FFFFFF"
                            : "#FFFFFF",

                        fontSize:
                          isMobile
                            ? 15
                            : 16,

                        lineHeight:
                          isMobile
                            ? 21
                            : 22,

                        marginTop:
                          imageUrl ||
                          videoUrl
                            ? 8
                            : 0,

                        flexShrink:
                          1,
                      }}
                    >
                      {item.text}
                    </Text>

                  )}


                  {/* ==================================================
                      TIME + TICKS
                      ================================================== */}

                  {item.createdAt && (

                    <View
                      style={{
                        flexDirection:
                          "row",

                        alignItems:
                          "center",

                        justifyContent:
                          "flex-end",

                        alignSelf:
                          "flex-end",

                        marginTop:
                          5,

                        maxWidth:
                          "100%",
                      }}
                    >

                      <Text
                        style={{
                          color:
                            isMine
                              ? "rgba(255,255,255,0.75)"
                              : "rgba(255,255,255,0.65)",

                          fontSize:
                            10,
                        }}
                      >
                        {
                          new Date(
                            item.createdAt
                          ).toLocaleTimeString(
                            [],
                            {
                              hour:
                                "2-digit",

                              minute:
                                "2-digit",
                            }
                          )
                        }
                      </Text>


                      {isMine && (

                        <Text
                          style={{
                            color:
                              "#FFFFFF",

                            fontSize:
                              11,

                            fontWeight:
                              "700",

                            marginLeft:
                              5,

                            letterSpacing:
                              -2,
                          }}
                        >
                          ✓✓
                        </Text>

                      )}

                    </View>

                  )}

                </View>

              </View>
            );
          }}
        />

      </View>


      {/* ======================================================
          TYPING INDICATOR
          ====================================================== */}

      {isTyping && (

        <View
          style={{
            paddingHorizontal:
              isMobile
                ? 14
                : 20,

            paddingBottom:
              6,

            // Transparent so wallpaper remains visible.

            backgroundColor:
              "rgba(0,0,0,0.18)",
          }}
        >

          <Text
            style={{
              color:
                wallpaperSecondaryText,

              fontSize:
                13,

              fontStyle:
                "italic",
            }}
          >
            {name} is typing...
          </Text>

        </View>

      )}


      {/* ======================================================
          EMOJI KEYBOARD
          ====================================================== */}

      {showEmojiPicker && (

        <View
          style={{
            width:
              "100%",

            height:
              isMobile
                ? 280
                : 320,

            // Slight transparent layer so wallpaper
            // remains part of the conversation design.

            backgroundColor:
              "rgba(0,0,0,0.25)",

            overflow:
              "hidden",

            borderTopWidth:
              1,

            borderTopColor:
              "rgba(255,255,255,0.15)",

            flexShrink:
              0,
          }}
        >

          <EmojiKeyboard
            onEmojiSelected={(
              emoji
            ) => {

              setText(
                (prev) =>
                  prev +
                  emoji.emoji
              );
            }}

            emojiSize={
              isMobile
                ? 24
                : 28
            }

            defaultHeight={
              isMobile
                ? 280
                : 320
            }

            expandable={
              false
            }

            categoryPosition="top"

            disableSafeArea
          />

        </View>

      )}


      {/* ======================================================
          MESSAGE INPUT
          ====================================================== */}

      <View
        style={{
          width:
            "100%",

          flexDirection:
            "row",

          alignItems:
            "center",

          paddingHorizontal:
            isMobile
              ? 8
              : 14,

          paddingVertical:
            isMobile
              ? 8
              : 12,

          // ==================================================
          // IMPORTANT
          // ==================================================
          //
          // INPUT BAR NOW FOLLOWS THE WALLPAPER.
          //
          // It is NOT using theme.background anymore.
          // It is NOT using selectedChatTheme either.

          backgroundColor:
            "rgba(0,0,0,0.20)",

          borderTopWidth:
            1,

          borderTopColor:
            "rgba(255,255,255,0.15)",

          flexShrink:
            0,
        }}
      >


        {/* ==================================================
            ATTACHMENT
            ================================================== */}

        <TouchableOpacity
          onPress={
            pickMedia
          }

          disabled={
            sendingMedia
          }

          style={{
            width:
              isMobile
                ? 38
                : 45,

            height:
              isMobile
                ? 38
                : 45,

            borderRadius:
              isMobile
                ? 19
                : 23,

            backgroundColor:
              "rgba(255,255,255,0.16)",

            justifyContent:
              "center",

            alignItems:
              "center",

            marginRight:
              isMobile
                ? 4
                : 8,

            flexShrink:
              0,

            borderWidth:
              1,

            borderColor:
              "rgba(255,255,255,0.15)",
          }}
        >

          <Text
            style={{
              fontSize:
                isMobile
                  ? 18
                  : 21,
            }}
          >
            {sendingMedia
              ? "⏳"
              : "📎"}
          </Text>

        </TouchableOpacity>


        {/* ==================================================
            EMOJI
            ================================================== */}

        <TouchableOpacity
          onPress={() =>
            setShowEmojiPicker(
              (prev) =>
                !prev
            )
          }

          activeOpacity={
            0.7
          }

          style={{
            width:
              isMobile
                ? 38
                : 45,

            height:
              isMobile
                ? 38
                : 45,

            borderRadius:
              isMobile
                ? 19
                : 23,

            backgroundColor:
              "rgba(255,255,255,0.16)",

            justifyContent:
              "center",

            alignItems:
              "center",

            marginRight:
              isMobile
                ? 4
                : 8,

            flexShrink:
              0,

            borderWidth:
              1,

            borderColor:
              "rgba(255,255,255,0.15)",
          }}
        >

          <Text
            style={{
              fontSize:
                isMobile
                  ? 18
                  : 21,
            }}
          >
            😊
          </Text>

        </TouchableOpacity>


        {/* ==================================================
            TEXT INPUT
            ================================================== */}

        <View
          style={{
            flex:
              1,

            minWidth:
              0,

            // Input itself also follows wallpaper.

            backgroundColor:
              "rgba(255,255,255,0.16)",

            borderRadius:
              25,

            paddingHorizontal:
              isMobile
                ? 13
                : 17,

            minHeight:
              isMobile
                ? 42
                : 48,

            justifyContent:
              "center",

            borderWidth:
              1,

            borderColor:
              "rgba(255,255,255,0.15)",
          }}
        >

          <TextInput
            value={
              text
            }

            onChangeText={
              handleTyping
            }

            placeholder=
              "Type a message..."

            placeholderTextColor=
              {
                "rgba(255,255,255,0.65)"
              }

            style={{
              color:
                "#FFFFFF",

              fontSize:
                isMobile
                  ? 14
                  : 15,

              paddingVertical:
                isMobile
                  ? 8
                  : 10,

              minWidth:
                0,
            }}
          />

        </View>


        {/* ==================================================
            SEND BUTTON
            ================================================== */}

        <TouchableOpacity
          onPress={
            sendMessage
          }

          activeOpacity={
            0.7
          }

          style={{
            width:
              isMobile
                ? 42
                : 48,

            height:
              isMobile
                ? 42
                : 48,

            borderRadius:
              isMobile
                ? 21
                : 24,

            // Chat color ONLY here.

            backgroundColor:
              selectedChatTheme,

            justifyContent:
              "center",

            alignItems:
              "center",

            marginLeft:
              isMobile
                ? 5
                : 9,

            flexShrink:
              0,
          }}
        >

          <Text
            style={{
              color:
                "#FFFFFF",

              fontSize:
                isMobile
                  ? 18
                  : 21,

              fontWeight:
                "bold",
            }}
          >
            ➤
          </Text>

        </TouchableOpacity>

      </View>


      {/* ======================================================
          FULLSCREEN IMAGE
          ====================================================== */}

      <Modal
        visible={
          fullScreenImage !==
          null
        }

        transparent={
          true
        }

        animationType="fade"

        onRequestClose={() =>
          setFullScreenImage(
            null
          )
        }
      >

        <View
          style={{
            flex:
              1,

            backgroundColor:
              "rgba(0,0,0,0.96)",

            justifyContent:
              "center",

            alignItems:
              "center",
          }}
        >

          <TouchableOpacity
            onPress={() =>
              setFullScreenImage(
                null
              )
            }

            style={{
              position:
                "absolute",

              top:
                50,

              right:
                20,

              width:
                45,

              height:
                45,

              borderRadius:
                23,

              backgroundColor:
                "rgba(255,255,255,0.15)",

              justifyContent:
                "center",

              alignItems:
                "center",

              zIndex:
                10,
            }}
          >

            <Text
              style={{
                color:
                  "#FFFFFF",

                fontSize:
                  24,

                fontWeight:
                  "600",
              }}
            >
              ✕
            </Text>

          </TouchableOpacity>


          {fullScreenImage && (

            <Image
              source={{
                uri:
                  fullScreenImage,
              }}

              style={{
                width:
                  "100%",

                height:
                  "85%",
              }}

              resizeMode="contain"
            />

          )}

        </View>

      </Modal>


      {/* ======================================================
          FULLSCREEN VIDEO
          ====================================================== */}

      <Modal
        visible={
          fullScreenVideo !==
          null
        }

        transparent={
          true
        }

        animationType="fade"

        onRequestClose={() =>
          setFullScreenVideo(
            null
          )
        }
      >

        <View
          style={{
            flex:
              1,

            backgroundColor:
              "black",

            justifyContent:
              "center",

            alignItems:
              "center",
          }}
        >

          <TouchableOpacity
            onPress={() =>
              setFullScreenVideo(
                null
              )
            }

            style={{
              position:
                "absolute",

              top:
                50,

              right:
                20,

              width:
                45,

              height:
                45,

              borderRadius:
                23,

              backgroundColor:
                "rgba(255,255,255,0.15)",

              justifyContent:
                "center",

              alignItems:
                "center",

              zIndex:
                20,
            }}
          >

            <Text
              style={{
                color:
                  "#FFFFFF",

                fontSize:
                  24,

                fontWeight:
                  "600",
              }}
            >
              ✕
            </Text>

          </TouchableOpacity>


          {fullScreenVideo && (

            <View
              style={{
                width:
                  "100%",

                height:
                  "100%",
              }}
            >

              <ChatVideo
                videoUrl={
                  fullScreenVideo
                }

                fullScreen
              />

            </View>

          )}

        </View>

      </Modal>

    </KeyboardAvoidingView>
  );
}