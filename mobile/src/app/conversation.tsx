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

import { useLocalSearchParams, router } from "expo-router";

import { useClerkAxios } from "../lib/clerkAxios";

import { useAuth } from "@clerk/expo";

import { useEffect, useState } from "react";

import * as ImagePicker from "expo-image-picker";

import { VideoView, useVideoPlayer } from "expo-video";

import socket from "../lib/socket";

import { EmojiKeyboard } from "rn-emoji-keyboard";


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
  const player = useVideoPlayer(videoUrl, (player) => {
    player.loop = false;
  });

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
// MAIN CONVERSATION
// ============================================================

export default function Conversation() {
  // ==========================================================
  // GET CHAT USER DATA
  // ==========================================================

  const {
    userId,
    name,
    profilePic,
    isOnline: initialOnline,
  } = useLocalSearchParams();


  // ==========================================================
  // SCREEN WIDTH
  // ==========================================================

  const { width: screenWidth } = useWindowDimensions();


  // ==========================================================
  // RESPONSIVE BREAKPOINT
  // ==========================================================

  const isMobile = screenWidth < 500;


  // ==========================================================
  // RESPONSIVE MEDIA SIZE
  // ==========================================================

  const bubbleMaxWidth = isMobile
    ? screenWidth * 0.86
    : screenWidth * 0.78;

  const mediaWidth = Math.min(
    230,
    bubbleMaxWidth - 12
  );

  const mediaHeight = mediaWidth;

  const videoWidth = Math.min(
    230,
    bubbleMaxWidth - 12
  );

  const videoHeight = videoWidth * 0.68;


  // ==========================================================
  // CHAT STATES
  // ==========================================================

  const [isUserOnline, setIsUserOnline] = useState(
    initialOnline === "true"
  );

  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState<any[]>([]);

  const [text, setText] = useState("");

  const [sendingMedia, setSendingMedia] = useState(false);


  // ==========================================================
  // EMOJI PICKER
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
  // CLERK + AXIOS
  // ==========================================================

  const { userId: myUserId } = useAuth();

  const axios = useClerkAxios();


  // ==========================================================
  // GET OLD MESSAGES
  // ==========================================================

  useEffect(() => {
    if (!userId) return;

    axios
      .get(`/messages/${userId}`)
      .then((res) => {
        console.log(
          "OLD MESSAGES:",
          res.data
        );

        setMessages(res.data);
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
    if (!myUserId || !userId) return;

    console.log(
      "CONNECTING CHAT SOCKET..."
    );

    socket.io.opts.query = {
      userId: myUserId,
    };

    socket.connect();


    // ========================================================
    // ONLINE USERS
    // ========================================================

    socket.on(
      "getOnlineUsers",
      (onlineUsers) => {
        console.log(
          "CHAT ONLINE USERS:",
          onlineUsers
        );

        setIsUserOnline(
          onlineUsers.includes(userId)
        );
      }
    );


    // ========================================================
    // USER TYPING
    // ========================================================

    socket.on(
      "userTyping",
      ({ userId: typingUserId }) => {
        if (
          typingUserId === userId
        ) {
          setIsTyping(true);
        }
      }
    );


    // ========================================================
    // USER STOP TYPING
    // ========================================================

    socket.on(
      "userStopTyping",
      ({ userId: typingUserId }) => {
        if (
          typingUserId === userId
        ) {
          setIsTyping(false);
        }
      }
    );


    // ========================================================
    // NEW MESSAGE
    // ========================================================

    socket.on(
      "newMessage",
      (message) => {
        console.log(
          "NEW MESSAGE:",
          JSON.stringify(
            message,
            null,
            2
          )
        );

        if (
          message.senderId === userId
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


    // ========================================================
    // CLEANUP
    // ========================================================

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
  // HANDLE TYPING
  // ==========================================================

  const handleTyping = (
    value: string
  ) => {
    setText(value);

    if (!userId) return;

    if (
      value.trim().length > 0
    ) {
      socket.emit(
        "typing",
        {
          receiverId: userId,
        }
      );
    } else {
      socket.emit(
        "stopTyping",
        {
          receiverId: userId,
        }
      );
    }
  };


  // ==========================================================
  // SEND TEXT MESSAGE
  // ==========================================================

  const sendMessage = async () => {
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
            text: text.trim(),
          }
        );

      console.log(
        "TEXT RESPONSE:",
        JSON.stringify(
          res.data,
          null,
          2
        )
      );

      setMessages(
        (prev) => [
          ...prev,
          res.data,
        ]
      );

      setText("");

      setShowEmojiPicker(false);

      socket.emit(
        "stopTyping",
        {
          receiverId: userId,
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

  const pickMedia = async () => {
    if (!userId) return;

    try {
      const permission =
        await ImagePicker
          .requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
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
            allowsEditing: false,
            quality: 0.8,
          });

      if (result.canceled) {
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

      console.log(
        "SELECTED MEDIA:",
        asset
      );

      setSendingMedia(true);

      const isVideo =
        asset.type === "video";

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

      console.log(
        "FILE NAME:",
        fileName
      );

      console.log(
        "MIME TYPE:",
        mimeType
      );

      console.log(
        "PLATFORM:",
        Platform.OS
      );

      const formData =
        new FormData();


      // ======================================================
      // WEB
      // ======================================================

      if (
        Platform.OS === "web"
      ) {
        console.log(
          "WEB MEDIA UPLOAD"
        );

        const response =
          await fetch(
            asset.uri
          );

        if (!response.ok) {
          throw new Error(
            "Could not read selected media"
          );
        }

        const blob =
          await response.blob();

        console.log(
          "BLOB CREATED:",
          {
            size: blob.size,
            type: blob.type,
          }
        );

        formData.append(
          "media",
          blob,
          fileName
        );
      }


      // ======================================================
      // ANDROID / IOS
      // ======================================================

      else {
        console.log(
          "NATIVE MEDIA UPLOAD"
        );

        formData.append(
          "media",
          {
            uri: asset.uri,
            name: fileName,
            type: mimeType,
          } as any
        );
      }

      console.log(
        "FORM DATA CREATED"
      );


      // ======================================================
      // SEND MEDIA
      // ======================================================

      const res =
        await axios.post(
          `/messages/send/${userId}`,
          formData
        );

      console.log(
        "MEDIA RESPONSE:",
        JSON.stringify(
          res.data,
          null,
          2
        )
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

      console.log(
        "FULL MEDIA ERROR:",
        error
      );
    } finally {
      setSendingMedia(false);
    }
  };


  // ==========================================================
  // UI
  // ==========================================================

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
        width: "100%",
        backgroundColor: "#0F172A",
      }}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >

      {/* ======================================================
          HEADER
          ====================================================== */}

      <View
        style={{
          width: "100%",
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal:
            isMobile ? 12 : 18,
          paddingTop: 55,
          paddingBottom: 16,
          backgroundColor: "#111827",
          borderBottomWidth: 1,
          borderBottomColor: "#1E293B",
        }}
      >

        {/* BACK */}

        <TouchableOpacity
          onPress={() =>
            router.replace("/chat")
          }
          style={{
            width:
              isMobile ? 38 : 42,
            height:
              isMobile ? 38 : 42,
            borderRadius:
              isMobile ? 19 : 21,
            backgroundColor:
              "#1E293B",
            justifyContent:
              "center",
            alignItems:
              "center",
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize:
                isMobile ? 23 : 25,
            }}
          >
            ‹
          </Text>
        </TouchableOpacity>


        {/* AVATAR */}

        <View
          style={{
            marginLeft:
              isMobile ? 8 : 12,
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
                isMobile ? 42 : 46,
              height:
                isMobile ? 42 : 46,
              borderRadius:
                isMobile ? 21 : 23,
            }}
          />

          <View
            style={{
              position:
                "absolute",
              right: 0,
              bottom: 0,
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor:
                isUserOnline
                  ? "#22C55E"
                  : "#64748B",
              borderWidth: 2,
              borderColor:
                "#111827",
            }}
          />
        </View>


        {/* NAME */}

        <View
          style={{
            marginLeft:
              isMobile ? 8 : 12,
            flex: 1,
            minWidth: 0,
          }}
        >
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              color: "white",
              fontSize:
                isMobile ? 16 : 18,
              fontWeight: "700",
            }}
          >
            {name}
          </Text>

          <Text
            style={{
              color:
                isUserOnline
                  ? "#22C55E"
                  : "#64748B",
              fontSize:
                isMobile ? 12 : 13,
              marginTop: 2,
            }}
          >
            ●{" "}
            {isUserOnline
              ? "Online"
              : "Offline"}
          </Text>
        </View>
      </View>


      {/* ======================================================
          CHAT LIST
          ====================================================== */}

      <FlatList
        data={messages}
        keyExtractor={(
          item,
          index
        ) =>
          item._id ||
          index.toString()
        }
        style={{
          flex: 1,
          width: "100%",
        }}
        contentContainerStyle={{
          paddingHorizontal:
            isMobile ? 10 : 16,
          paddingVertical: 20,
          alignSelf: "stretch",
        }}
        showsVerticalScrollIndicator={
          false
        }

        renderItem={({ item }) => {
          const isMine =
            item.senderId !== userId;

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
                width: "100%",
                alignItems:
                  isMine
                    ? "flex-end"
                    : "flex-start",
                marginBottom: 12,
              }}
            >

              {/* MESSAGE BUBBLE */}

              <View
                style={{
                  backgroundColor:
                    isMine
                      ? "#2563EB"
                      : "#1E293B",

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

                  borderRadius: 18,

                  maxWidth:
                    isMobile
                      ? "86%"
                      : "78%",

                  minWidth: 0,

                  overflow: "hidden",
                }}
              >

                {/* IMAGE */}

                {imageUrl && (
                  <TouchableOpacity
                    activeOpacity={0.9}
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
                        uri: imageUrl,
                      }}
                      style={{
                        width:
                          mediaWidth,
                        height:
                          mediaHeight,
                        maxWidth:
                          "100%",
                        borderRadius: 14,
                        backgroundColor:
                          "#334155",
                      }}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                )}


                {/* VIDEO */}

                {videoUrl && (
                  <TouchableOpacity
                    activeOpacity={0.9}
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
                        borderRadius: 14,
                        backgroundColor:
                          "#334155",
                        justifyContent:
                          "center",
                        alignItems:
                          "center",
                      }}
                    >

                      {/* PLAY BUTTON */}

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
                            color: "white",
                            fontSize:
                              isMobile
                                ? 22
                                : 27,
                            marginLeft: 3,
                          }}
                        >
                          ▶
                        </Text>
                      </View>

                      <Text
                        style={{
                          color: "white",
                          marginTop: 8,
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


                {/* TEXT */}

                {item.text && (
                  <Text
                    style={{
                      color: "white",
                      fontSize:
                        isMobile ? 15 : 16,
                      lineHeight:
                        isMobile ? 21 : 22,
                      marginTop:
                        imageUrl ||
                        videoUrl
                          ? 8
                          : 0,
                      flexShrink: 1,
                    }}
                  >
                    {item.text}
                  </Text>
                )}


                {/* TIME + DOUBLE TICKS */}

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
                      marginTop: 5,
                      maxWidth: "100%",
                    }}
                  >
                    <Text
                      style={{
                        color:
                          isMine
                            ? "#BFDBFE"
                            : "#94A3B8",
                        fontSize: 10,
                      }}
                    >
                      {new Date(
                        item.createdAt
                      ).toLocaleTimeString(
                        [],
                        {
                          hour:
                            "2-digit",
                          minute:
                            "2-digit",
                        }
                      )}
                    </Text>

                    {isMine && (
                      <Text
                        style={{
                          color:
                            "#38BDF8",
                          fontSize: 11,
                          fontWeight:
                            "700",
                          marginLeft: 5,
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


      {/* ======================================================
          TYPING INDICATOR
          ====================================================== */}

      {isTyping && (
        <View
          style={{
            paddingHorizontal:
              isMobile ? 14 : 20,
            paddingBottom: 6,
          }}
        >
          <Text
            style={{
              color: "#94A3B8",
              fontSize: 13,
              fontStyle:
                "italic",
            }}
          >
            {name} is typing...
          </Text>
        </View>
      )}


      {/* ======================================================
          INLINE EMOJI KEYBOARD
          ====================================================== */}

      {showEmojiPicker && (
        <View
          style={{
            width: "100%",
            height:
              isMobile ? 280 : 320,
            backgroundColor:
              "#111827",
            overflow: "hidden",
            borderTopWidth: 1,
            borderTopColor:
              "#1E293B",
            flexShrink: 0,
          }}
        >
          <EmojiKeyboard
            onEmojiSelected={(emoji) => {
              setText(
                (prev) =>
                  prev + emoji.emoji
              );
            }}
            emojiSize={
              isMobile ? 24 : 28
            }
            defaultHeight={
              isMobile ? 280 : 320
            }
            expandable={false}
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
          width: "100%",
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal:
            isMobile ? 8 : 14,
          paddingVertical:
            isMobile ? 8 : 12,
          backgroundColor:
            "#111827",
          borderTopWidth: 1,
          borderTopColor:
            "#1E293B",
          flexShrink: 0,
        }}
      >

        {/* ATTACHMENT BUTTON */}

        <TouchableOpacity
          onPress={pickMedia}
          disabled={sendingMedia}
          style={{
            width:
              isMobile ? 38 : 45,
            height:
              isMobile ? 38 : 45,
            borderRadius:
              isMobile ? 19 : 23,
            backgroundColor:
              "#1E293B",
            justifyContent:
              "center",
            alignItems:
              "center",
            marginRight:
              isMobile ? 4 : 8,
            flexShrink: 0,
          }}
        >
          <Text
            style={{
              fontSize:
                isMobile ? 18 : 21,
            }}
          >
            {sendingMedia
              ? "⏳"
              : "📎"}
          </Text>
        </TouchableOpacity>


        {/* EMOJI BUTTON */}

        <TouchableOpacity
          onPress={() =>
            setShowEmojiPicker(
              (prev) => !prev
            )
          }
          activeOpacity={0.7}
          style={{
            width:
              isMobile ? 38 : 45,
            height:
              isMobile ? 38 : 45,
            borderRadius:
              isMobile ? 19 : 23,
            backgroundColor:
              showEmojiPicker
                ? "#334155"
                : "#1E293B",
            justifyContent:
              "center",
            alignItems:
              "center",
            marginRight:
              isMobile ? 4 : 8,
            flexShrink: 0,
          }}
        >
          <Text
            style={{
              fontSize:
                isMobile ? 18 : 21,
            }}
          >
            😊
          </Text>
        </TouchableOpacity>


        {/* TEXT INPUT */}

        <View
          style={{
            flex: 1,
            minWidth: 0,
            backgroundColor:
              "#1E293B",
            borderRadius: 25,
            paddingHorizontal:
              isMobile ? 13 : 17,
            minHeight:
              isMobile ? 42 : 48,
            justifyContent:
              "center",
          }}
        >
          <TextInput
            value={text}
            onChangeText={
              handleTyping
            }
            placeholder="Type a message..."
            placeholderTextColor="#64748B"
            style={{
              color: "white",
              fontSize:
                isMobile ? 14 : 15,
              paddingVertical:
                isMobile ? 8 : 10,
              minWidth: 0,
            }}
          />
        </View>


        {/* SEND BUTTON */}

        <TouchableOpacity
          onPress={sendMessage}
          activeOpacity={0.7}
          style={{
            width:
              isMobile ? 42 : 48,
            height:
              isMobile ? 42 : 48,
            borderRadius:
              isMobile ? 21 : 24,
            backgroundColor:
              "#2563EB",
            justifyContent:
              "center",
            alignItems:
              "center",
            marginLeft:
              isMobile ? 5 : 9,
            flexShrink: 0,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize:
                isMobile ? 18 : 21,
              fontWeight:
                "bold",
            }}
          >
            ➤
          </Text>
        </TouchableOpacity>
      </View>


      {/* ======================================================
          FULLSCREEN IMAGE MODAL
          ====================================================== */}

      <Modal
        visible={
          fullScreenImage !== null
        }
        transparent={true}
        animationType="fade"
        onRequestClose={() =>
          setFullScreenImage(null)
        }
      >
        <View
          style={{
            flex: 1,
            backgroundColor:
              "rgba(0,0,0,0.96)",
            justifyContent:
              "center",
            alignItems:
              "center",
          }}
        >

          {/* CLOSE */}

          <TouchableOpacity
            onPress={() =>
              setFullScreenImage(
                null
              )
            }
            activeOpacity={0.8}
            style={{
              position:
                "absolute",
              top: 50,
              right: 20,
              width: 45,
              height: 45,
              borderRadius: 23,
              backgroundColor:
                "rgba(255,255,255,0.15)",
              justifyContent:
                "center",
              alignItems:
                "center",
              zIndex: 10,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 24,
                fontWeight:
                  "600",
              }}
            >
              ✕
            </Text>
          </TouchableOpacity>


          {/* IMAGE */}

          {fullScreenImage && (
            <Image
              source={{
                uri:
                  fullScreenImage,
              }}
              style={{
                width: "100%",
                height: "85%",
              }}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>


      {/* ======================================================
          FULLSCREEN VIDEO MODAL
          ====================================================== */}

      <Modal
        visible={
          fullScreenVideo !== null
        }
        transparent={true}
        animationType="fade"
        onRequestClose={() =>
          setFullScreenVideo(null)
        }
      >
        <View
          style={{
            flex: 1,
            backgroundColor:
              "black",
            justifyContent:
              "center",
            alignItems:
              "center",
          }}
        >

          {/* CLOSE */}

          <TouchableOpacity
            onPress={() =>
              setFullScreenVideo(
                null
              )
            }
            activeOpacity={0.8}
            style={{
              position:
                "absolute",
              top: 50,
              right: 20,
              width: 45,
              height: 45,
              borderRadius: 23,
              backgroundColor:
                "rgba(255,255,255,0.15)",
              justifyContent:
                "center",
              alignItems:
                "center",
              zIndex: 20,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 24,
                fontWeight:
                  "600",
              }}
            >
              ✕
            </Text>
          </TouchableOpacity>


          {/* VIDEO */}

          {fullScreenVideo && (
            <View
              style={{
                width: "100%",
                height: "100%",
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