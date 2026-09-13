import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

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

export default function OnboardingScreen() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(35)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fade.setValue(0);
    slide.setValue(35);
    scale.setValue(0.9);

    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 500,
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

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: -8,
          duration: 1800,
          useNativeDriver: true,
        }),

        Animated.timing(float, {
          toValue: 8,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const goToChat = () => {
    router.replace("/chat");
  };

  const next = () => {
    if (current < 2) {
      setCurrent(current + 1);
    } else {
      goToChat();
    }
  };

  const skip = () => {
    goToChat();
  };

  const isThird = current === 2;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        <View style={styles.blobTopLeft} />
        <View style={styles.blobTopRight} />
        <View style={styles.blobBottomLeft} />
        <View style={styles.blobBottomRight} />

        <View style={styles.curveOne} />
        <View style={styles.curveTwo} />

        {/* TOP BAR */}

        <View style={styles.topBar}>
          {isThird ? (
            <View />
          ) : (
            <Pressable
              onPress={skip}
              style={({ pressed }) => [
                styles.skipButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          )}

          {isThird && (
            <Pressable
              onPress={goToChat}
              style={({ pressed }) => [
                styles.getStartedTop,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.getStartedTopText}>
                Get Started
              </Text>
            </Pressable>
          )}
        </View>

        {/* MAIN CONTENT */}

        <View style={styles.content}>

          <Animated.View
            style={[
              styles.imageArea,
              {
                opacity: fade,
                transform: [
                  {
                    translateY: Animated.add(slide, float),
                  },
                  { scale },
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

          {/* TEXT */}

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

        {/* BOTTOM */}

        <View style={styles.bottom}>

          {isThird && (
            <Animated.View
              style={[
                styles.privateRow,
                {
                  opacity: fade,
                },
              ]}
            >
              <Text style={styles.shield}>♢</Text>

              <Text style={styles.privateText}>
                Fast, simple & private messaging
              </Text>
            </Animated.View>
          )}

          {/* DOTS */}

          <View style={styles.dots}>
            {[0, 1, 2].map((index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  current === index && styles.activeDot,
                ]}
              />
            ))}
          </View>

          {/* BUTTON */}

          <Pressable
            onPress={next}
            style={({ pressed }) => [
              styles.buttonShadow,
              pressed && styles.buttonPressed,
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },

  topBar: {
    position: "absolute",
    top: Platform.OS === "android" ? 18 : 12,
    left: 22,
    right: 22,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 5,
  },

  skipText: {
    color: "#8B20F5",
    fontSize: 14,
    fontWeight: "700",
  },

  getStartedTop: {
    paddingVertical: 8,
    paddingHorizontal: 5,
  },

  getStartedTopText: {
    color: "#8B20F5",
    fontSize: 13,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.5,
  },

  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  imageArea: {
    width: Math.min(width * 0.82, 350),
    height: 310,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },

  illustration: {
    width: "100%",
    height: "100%",
  },

  logo: {
    width: 155,
    height: 155,
  },

  textArea: {
    width: "100%",
    maxWidth: 390,
    marginTop: 5,
  },

  title: {
    color: "#102047",
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.7,
    textAlign: "left",
  },

  description: {
    color: "#8190A8",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
    textAlign: "left",
  },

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

  bottom: {
    alignItems: "center",
    paddingHorizontal: 25,
    paddingBottom:
      Platform.OS === "ios" ? 20 : 18,
  },

  privateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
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

  dots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 17,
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

  /* NO WHITE BOX */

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
    transform: [{ scale: 0.91 }],
    opacity: 0.9,
  },

  /* ARROW BUTTON */

  nextButton: {
    width: 55,
    height: 55,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "transparent",
  },

  /* CONTINUE BUTTON */

  getStartedButton: {
    width: Math.min(width - 50, 390),
    height: 54,
    borderRadius: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "transparent",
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
    marginLeft: 0,
    textAlign: "center",
    lineHeight: 28,
  },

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

  curveOne: {
    position: "absolute",
    width: 180,
    height: 2,
    right: -50,
    top: 240,
    backgroundColor: "#C4B5FD",
    transform: [{ rotate: "-60deg" }],
    opacity: 0.4,
  },

  curveTwo: {
    position: "absolute",
    width: 160,
    height: 2,
    left: -60,
    bottom: 260,
    backgroundColor: "#A5B4FC",
    transform: [{ rotate: "-45deg" }],
    opacity: 0.35,
  },
});