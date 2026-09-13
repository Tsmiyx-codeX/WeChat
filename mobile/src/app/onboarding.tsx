import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

/* =========================================================
   ONBOARDING SLIDES
========================================================= */

const slides = [
  {
    title: "Real Conversations",
    description:
      "Send messages, share media, make new friends and stay connected — anytime, anywhere.",
    image: require("../../assets/onboarding-chat.png"),
  },

  {
    title: "Share What Matters",
    description:
      "Photos, videos, voice messages, emojis and more. Express yourself in your own way.",
    image: require("../../assets/onboarding-share.png"),
  },
];

/* =========================================================
   MAIN SCREEN
========================================================= */

export default function OnboardingScreen() {
  const router = useRouter();

  const [current, setCurrent] = useState(0);

  /* =======================================================
     ANIMATIONS
  ======================================================= */

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(30)).current;
  const scale = useRef(new Animated.Value(0.92)).current;
  const float = useRef(new Animated.Value(0)).current;

  /* =======================================================
     SLIDE ENTER ANIMATION
  ======================================================= */

  useEffect(() => {
    fade.setValue(0);
    slide.setValue(30);
    scale.setValue(0.92);

    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),

      Animated.spring(slide, {
        toValue: 0,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),

      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();
  }, [current]);

  /* =======================================================
     FLOATING ILLUSTRATION
  ======================================================= */

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: -7,
          duration: 1800,
          useNativeDriver: true,
        }),

        Animated.timing(float, {
          toValue: 7,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, []);

  /* =======================================================
     NAVIGATION
  ======================================================= */

  const goToChat = () => {
    router.replace("/chat");
  };

  const next = () => {
    if (current < 2) {
      setCurrent((prev) => prev + 1);
    } else {
      goToChat();
    }
  };

  const skip = () => {
    goToChat();
  };

  const isThird = current === 2;

  /* =======================================================
     UI
  ======================================================= */

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "bottom"]}
    >
      <View style={styles.container}>

        {/* =================================================
            BACKGROUND DECORATION
        ================================================= */}

        <View style={styles.blobTopLeft} />
        <View style={styles.blobTopRight} />
        <View style={styles.blobBottomLeft} />
        <View style={styles.blobBottomRight} />

        <View style={styles.curveOne} />
        <View style={styles.curveTwo} />

        {/* =================================================
            TOP BAR

            IMPORTANT:
            This is NO LONGER absolute.
            It stays safely below the status bar.
        ================================================= */}

        <View style={styles.topBar}>

          {/* LEFT */}

          {!isThird ? (
            <Pressable
              onPress={skip}
              style={({ pressed }) => [
                styles.topButton,
                pressed && styles.topButtonPressed,
              ]}
            >
              <Text style={styles.skipText}>
                Skip
              </Text>
            </Pressable>
          ) : (
            <View style={styles.topPlaceholder} />
          )}

          {/* RIGHT */}

          {isThird ? (
            <Pressable
              onPress={goToChat}
              style={({ pressed }) => [
                styles.topButton,
                pressed && styles.topButtonPressed,
              ]}
            >
              <Text style={styles.getStartedTopText}>
                Get Started
              </Text>
            </Pressable>
          ) : (
            <View style={styles.topPlaceholder} />
          )}

        </View>

        {/* =================================================
            CENTER CONTENT

            This section occupies the middle of the screen.
        ================================================= */}

        <View style={styles.content}>

          {/* IMAGE */}

          <Animated.View
            style={[
              styles.imageArea,
              {
                opacity: fade,

                transform: [
                  {
                    translateY: Animated.add(
                      slide,
                      float
                    ),
                  },

                  {
                    scale,
                  },
                ],
              },
            ]}
          >

            {isThird ? (
              <Image
                source={require(
                  "../../assets/quickchat-logo-light.png"
                )}
                style={styles.logo}
                resizeMode="contain"
              />
            ) : (
              <Image
                source={slides[current].image}
                style={styles.illustration}
                resizeMode="contain"
              />
            )}

          </Animated.View>

          {/* =================================================
              TEXT
          ================================================= */}

          <Animated.View
            style={[
              styles.textArea,
              {
                opacity: fade,

                transform: [
                  {
                    translateY: slide,
                  },
                ],
              },
            ]}
          >

            {isThird ? (
              <>
                <Text style={styles.brandName}>
                  We{" "}
                  <Text style={styles.brandPurple}>
                    Chat
                  </Text>
                </Text>

                <Text style={styles.thirdDescription}>
                  Connect. Chat. Stay Close.
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.title}>
                  {slides[current].title}
                </Text>

                <Text style={styles.description}>
                  {slides[current].description}
                </Text>
              </>
            )}

          </Animated.View>

        </View>

        {/* =================================================
            BOTTOM CONTROLS

            Raised slightly from the bottom so the arrow /
            Continue button does NOT touch the navigation area.
        ================================================= */}

        <View style={styles.bottom}>

          {/* PRIVATE MESSAGE TEXT */}

          {isThird && (
            <Animated.View
              style={[
                styles.privateRow,
                {
                  opacity: fade,
                },
              ]}
            >

              <Text style={styles.shield}>
                ♢
              </Text>

              <Text style={styles.privateText}>
                Fast, simple & private messaging
              </Text>

            </Animated.View>
          )}

          {/* =================================================
              PROGRESS DOTS
          ================================================= */}

          <View style={styles.dots}>

            {[0, 1, 2].map((index) => (
              <Animated.View
                key={index}
                style={[
                  styles.dot,

                  current === index &&
                    styles.activeDot,
                ]}
              />
            ))}

          </View>

          {/* =================================================
              MAIN BUTTON
          ================================================= */}

          <Pressable
            onPress={next}
            style={({ pressed }) => [
              styles.buttonShadow,

              pressed &&
                styles.buttonPressed,
            ]}
          >

            <LinearGradient
              colors={[
                "#8B20F5",
                "#5B45F5",
                "#3268F5",
              ]}
              start={{
                x: 0,
                y: 0,
              }}
              end={{
                x: 1,
                y: 0,
              }}
              style={
                isThird
                  ? styles.getStartedButton
                  : styles.nextButton
              }
            >

              {isThird ? (
                <>
                  <Text style={styles.getStartedText}>
                    Continue
                  </Text>

                  <Text style={styles.arrow}>
                    →
                  </Text>
                </>
              ) : (
                <Text style={styles.arrow}>
                  →
                </Text>
              )}

            </LinearGradient>

          </Pressable>

        </View>

      </View>
    </SafeAreaView>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({

  /* =======================================================
     SCREEN
  ======================================================= */

  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },

  /* =======================================================
     TOP BAR

     FIX:
     No absolute positioning.
     This keeps Skip / Get Started properly below
     the status bar.
  ======================================================= */

  topBar: {
    width: "100%",
    height: 65,

    paddingHorizontal: 24,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  topButton: {
    minWidth: 60,

    paddingVertical: 8,
    paddingHorizontal: 6,

    justifyContent: "center",
    alignItems: "center",
  },

  topPlaceholder: {
    width: 60,
    height: 40,
  },

  topButtonPressed: {
    opacity: 0.5,
    transform: [
      {
        scale: 0.96,
      },
    ],
  },

  skipText: {
    color: "#8B20F5",
    fontSize: 14,
    fontWeight: "700",
  },

  getStartedTopText: {
    color: "#8B20F5",
    fontSize: 13,
    fontWeight: "800",
  },

  /* =======================================================
     CENTER CONTENT
  ======================================================= */

  content: {
    flex: 1,

    alignItems: "center",
    justifyContent: "center",

    paddingHorizontal: 25,

    /* Keeps content visually centered instead of
       touching the top/bottom sections. */
    paddingBottom: 12,
  },

  /* =======================================================
     IMAGE
  ======================================================= */

  imageArea: {
    width: Math.min(width * 0.82, 350),

    height: 290,

    alignItems: "center",
    justifyContent: "center",

    marginBottom: 8,
  },

  illustration: {
    width: "100%",
    height: "100%",
  },

  logo: {
    width: 145,
    height: 145,
  },

  /* =======================================================
     TEXT
  ======================================================= */

  textArea: {
    width: "100%",
    maxWidth: 390,

    alignItems: "center",
  },

  title: {
    color: "#102047",

    fontSize: 29,
    lineHeight: 36,

    fontWeight: "800",

    letterSpacing: -0.7,

    textAlign: "center",
  },

  description: {
    color: "#8190A8",

    fontSize: 15,
    lineHeight: 23,

    marginTop: 10,

    maxWidth: 370,

    textAlign: "center",
  },

  /* =======================================================
     THIRD SCREEN BRAND
  ======================================================= */

  brandName: {
    color: "#102047",

    fontSize: 39,

    fontWeight: "900",

    letterSpacing: -1.5,

    textAlign: "center",
  },

  brandPurple: {
    color: "#8B20F5",
  },

  thirdDescription: {
    color: "#8190A8",

    fontSize: 15,

    textAlign: "center",

    marginTop: 8,
  },

  /* =======================================================
     BOTTOM SECTION

     FIX:
     More bottom padding raises the button.
  ======================================================= */

  bottom: {
    width: "100%",

    alignItems: "center",

    paddingHorizontal: 25,

    /* Button is now comfortably above navigation bar. */
    paddingBottom: 45,

    paddingTop: 8,
  },

  /* =======================================================
     PRIVATE MESSAGE
  ======================================================= */

  privateRow: {
    flexDirection: "row",

    alignItems: "center",

    marginBottom: 13,
  },

  shield: {
    color: "#7C8BA6",

    fontSize: 17,

    marginRight: 7,
  },

  privateText: {
    color: "#8190A8",

    fontSize: 11,
  },

  /* =======================================================
     DOTS
  ======================================================= */

  dots: {
    flexDirection: "row",

    alignItems: "center",

    gap: 8,

    marginBottom: 14,
  },

  dot: {
    width: 7,
    height: 7,

    borderRadius: 5,

    backgroundColor: "#D9DFEC",
  },

  activeDot: {
    width: 9,
    height: 9,

    backgroundColor: "#8B20F5",
  },

  /* =======================================================
     BUTTON WRAPPER

     No white box.
  ======================================================= */

  buttonShadow: {
    backgroundColor: "transparent",

    alignItems: "center",
    justifyContent: "center",

    shadowColor: "transparent",
    shadowOpacity: 0,
    shadowRadius: 0,

    shadowOffset: {
      width: 0,
      height: 0,
    },

    elevation: 0,
  },

  buttonPressed: {
    transform: [
      {
        scale: 0.94,
      },
    ],

    opacity: 0.9,
  },

  /* =======================================================
     ARROW BUTTON

     Slightly larger and properly centered.
  ======================================================= */

  nextButton: {
    width: 58,
    height: 58,

    borderRadius: 29,

    alignItems: "center",
    justifyContent: "center",

    overflow: "hidden",
  },

  /* =======================================================
     CONTINUE BUTTON
  ======================================================= */

  getStartedButton: {
    width: Math.min(width - 50, 390),

    height: 54,

    borderRadius: 28,

    flexDirection: "row",

    alignItems: "center",
    justifyContent: "center",

    overflow: "hidden",
  },

  getStartedText: {
    color: "#FFFFFF",

    fontSize: 16,

    fontWeight: "800",
  },

  arrow: {
    color: "#FFFFFF",

    fontSize: 25,

    fontWeight: "500",

    marginLeft: 8,

    textAlign: "center",

    lineHeight: 28,
  },

  /* =======================================================
     BACKGROUND BLOBS
  ======================================================= */

  blobTopLeft: {
    position: "absolute",

    width: 130,
    height: 130,

    borderRadius: 70,

    left: -75,
    top: 25,

    backgroundColor: "#F3E8FF",

    opacity: 0.6,
  },

  blobTopRight: {
    position: "absolute",

    width: 140,
    height: 140,

    borderRadius: 80,

    right: -70,
    top: 100,

    backgroundColor: "#EEF2FF",

    opacity: 0.65,
  },

  blobBottomLeft: {
    position: "absolute",

    width: 190,
    height: 190,

    borderRadius: 100,

    left: -100,
    bottom: -100,

    backgroundColor: "#EDE9FE",

    opacity: 0.7,
  },

  blobBottomRight: {
    position: "absolute",

    width: 130,
    height: 130,

    borderRadius: 80,

    right: -65,
    bottom: -45,

    backgroundColor: "#F3E8FF",

    opacity: 0.55,
  },

  /* =======================================================
     DECORATIVE CURVES
  ======================================================= */

  curveOne: {
    position: "absolute",

    width: 180,
    height: 2,

    right: -50,
    top: 240,

    backgroundColor: "#C4B5FD",

    transform: [
      {
        rotate: "-60deg",
      },
    ],

    opacity: 0.4,
  },

  curveTwo: {
    position: "absolute",

    width: 160,
    height: 2,

    left: -60,
    bottom: 260,

    backgroundColor: "#A5B4FC",

    transform: [
      {
        rotate: "-45deg",
      },
    ],

    opacity: 0.35,
  },
});