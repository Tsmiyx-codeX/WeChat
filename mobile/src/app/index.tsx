import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

export default function WelcomeScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  // Animations
  const imageOpacity = useRef(new Animated.Value(0)).current;
  const imageTranslate = useRef(new Animated.Value(35)).current;

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoTranslate = useRef(new Animated.Value(20)).current;

  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslate = useRef(new Animated.Value(15)).current;

  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const buttonTranslate = useRef(new Animated.Value(20)).current;

  const floating = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(imageOpacity, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(imageTranslate, {
          toValue: 0,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(logoTranslate, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslate, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),

      Animated.parallel([
        Animated.timing(buttonOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(buttonTranslate, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Floating image animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floating, {
          toValue: -7,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(floating, {
          toValue: 7,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(floating, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const imageSize = Math.min(width * 0.82, 360);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundBlobOne} />
      <View style={styles.backgroundBlobTwo} />

      <View style={styles.content}>

        {/* ILLUSTRATION */}
        <Animated.View
          style={[
            styles.imageWrapper,
            {
              opacity: imageOpacity,
              transform: [
                { translateY: imageTranslate },
                { translateY: floating },
              ],
            },
          ]}
        >
          <Image
            source={require("../../assets/onboarding.png")}
            style={{
              width: imageSize,
              height: imageSize,
            }}
            resizeMode="contain"
          />
        </Animated.View>

        {/* LOGO */}
        <Animated.View
          style={{
            opacity: logoOpacity,
            transform: [{ translateY: logoTranslate }],
          }}
        >
          <Image
            source={require("../../assets/quickchat-logo-light.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* BRAND + TAGLINE */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslate }],
            },
          ]}
        >
          <Text style={styles.title}>We Chat</Text>

          <Text style={styles.subtitle}>
            Connect. Chat. Stay Close.
          </Text>
        </Animated.View>

        {/* CONTINUE BUTTON */}
        <Animated.View
          style={[
            styles.buttonContainer,
            {
              opacity: buttonOpacity,
              transform: [{ translateY: buttonTranslate }],
            },
          ]}
        >
          <Pressable
            onPress={() => router.push("/signup")}
            style={({ pressed, hovered }) => [
              styles.buttonPressable,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
          >
            <LinearGradient
              colors={["#8B20F5", "#5B45F5", "#3268F5"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.button}
            >
              <Text style={styles.buttonText}>
                Continue
              </Text>

              <Text style={styles.arrow}>
                →
              </Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* FOOTER */}
        <Text style={styles.footer}>
          🔒 Fast, simple & private messaging
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },

  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  /* SOFT BACKGROUND SHAPES */

  backgroundBlobOne: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "#F3F0FF",
    top: -100,
    left: -95,
    opacity: 0.8,
  },

  backgroundBlobTwo: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#EEF3FF",
    bottom: -125,
    right: -110,
    opacity: 0.8,
  },

  /* ILLUSTRATION */

  imageWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: -18,
  },

  /* LOGO */

  logo: {
    width: 72,
    height: 72,
    marginTop: 2,
  },

  /* TEXT */

  textContainer: {
    alignItems: "center",
    marginTop: 4,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
    letterSpacing: -0.7,
  },

  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 5,
    letterSpacing: 0.2,
  },

  /* BUTTON */

  buttonContainer: {
    width: "100%",
    maxWidth: 390,
    marginTop: 42,
  },

  buttonPressable: {
    width: "100%",
    borderRadius: 30,
  },

  buttonHover: {
    transform: [{ scale: 1.02 }],
  },

  buttonPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },

  button: {
    width: "100%",
    height: 55,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",

    shadowColor: "#6845F5",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 7,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  arrow: {
    color: "#FFFFFF",
    fontSize: 20,
    marginLeft: 9,
    marginTop: -1,
  },

  /* FOOTER */

  footer: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 22,
  },
});