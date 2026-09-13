import { useSignIn, useSSO } from "@clerk/expo";
import { useSignInWithGoogle } from "@clerk/expo/google";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import * as AuthSession from "expo-auth-session";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function LoginScreen() {
  const router = useRouter();

  const { signIn } = useSignIn();
  const { startSSOFlow } = useSSO();

  const { startGoogleAuthenticationFlow } =
    useSignInWithGoogle();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // EMAIL + PASSWORD LOGIN
  // =========================

  const handleLogin = async () => {
    setError("");

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const result = await signIn.password({
        identifier: email.trim(),
        password: password,
      });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      // Check the Clerk SignIn object
      if (signIn.status === "complete") {
        await signIn.finalize({
          navigate: () => {
            router.replace("/chat");
          },
        });
      }
    } catch (err: any) {
      console.log("LOGIN ERROR:", err);

      setError(
        err?.message ||
          "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GOOGLE LOGIN
  // =========================

  const handleGoogle = async () => {
    setError("");
    setLoading(true);

    try {
      // =========================
      // ANDROID / IOS
      // =========================

      if (
        Platform.OS === "android" ||
        Platform.OS === "ios"
      ) {
        const result =
          await startGoogleAuthenticationFlow();

        console.log(
          "NATIVE GOOGLE LOGIN SESSION:",
          result.createdSessionId
        );

        if (
          result.createdSessionId &&
          result.setActive
        ) {
          await result.setActive({
            session: result.createdSessionId,
          });

          router.replace("/chat");
        }

        return;
      }

      // =========================
      // WEB
      // =========================

      const redirectUrl =
        AuthSession.makeRedirectUri();

      console.log(
        "GOOGLE LOGIN REDIRECT:",
        redirectUrl
      );

      const result = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl,
      });

      console.log(
        "WEB GOOGLE LOGIN RESULT:",
        result
      );

      if (result.createdSessionId) {
        if (result.setActive) {
          await result.setActive({
            session: result.createdSessionId,
          });

          router.replace("/chat");
        }

        return;
      }

      if (result.signIn) {
        console.log(
          "Google login requires additional steps."
        );
      }
    } catch (err: any) {
      console.log(
        "GOOGLE LOGIN ERROR:",
        JSON.stringify(err, null, 2)
      );

      if (
        err?.code === "SIGN_IN_CANCELLED" ||
        err?.code === "-5"
      ) {
        return;
      }

      setError(
        err?.message ||
          "Google login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // APPLE
  // =========================

  const handleApple = () => {
    Alert.alert(
      "Apple Sign-In",
      "Apple Sign-In setup will be configured separately."
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background}>

        {/* BACKGROUND BLOBS */}

        <View style={styles.blobTopRight} />
        <View style={styles.blobTopLeft} />
        <View style={styles.blobBottomLeft} />
        <View style={styles.blobBottomRight} />

        {/* DECORATIVE LINES */}

        <View style={styles.lineOne} />
        <View style={styles.lineTwo} />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.container}>

              {/* BACK */}

              <Pressable
                onPress={() => router.replace("/")}
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.backIcon}>
                  ‹
                </Text>

                <Text style={styles.backText}>
                  Back
                </Text>
              </Pressable>

              {/* LOGO */}

              <View style={styles.brandSection}>
                <Image
                  source={require(
                    "../../assets/quickchat-logo-light.png"
                  )}
                  style={styles.logo}
                  resizeMode="contain"
                />

                <Text style={styles.brandName}>
                  We{" "}
                  <Text style={styles.brandPurple}>
                    Chat
                  </Text>
                </Text>
              </View>

              {/* TITLE */}

              <Text style={styles.title}>
                Welcome Back 👋
              </Text>

              <Text style={styles.subtitle}>
                Log in to continue chatting with your community
              </Text>

              {/* GOOGLE */}

              <Pressable
                onPress={handleGoogle}
                disabled={loading}
                style={({ pressed }) => [
                  styles.socialButton,
                  pressed && styles.socialPressed,
                ]}
              >
                <Text style={styles.googleIcon}>
                  G
                </Text>

                <Text style={styles.socialText}>
                  {loading
                    ? "Connecting..."
                    : "Continue with Google"}
                </Text>
              </Pressable>

              {/* APPLE */}

              <Pressable
                onPress={handleApple}
                disabled={loading}
                style={({ pressed }) => [
                  styles.socialButton,
                  pressed && styles.socialPressed,
                ]}
              >
                <Text style={styles.appleIcon}>
                  
                </Text>

                <Text style={styles.socialText}>
                  Continue with Apple
                </Text>
              </Pressable>

              {/* DIVIDER */}

              <View style={styles.dividerRow}>
                <View style={styles.divider} />

                <Text style={styles.orText}>
                  or
                </Text>

                <View style={styles.divider} />
              </View>

              {/* EMAIL */}

              <View style={styles.inputWrapper}>
                <Text style={styles.inputIcon}>
                  ✉
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Email or phone number"
                  placeholderTextColor="#7C8BA6"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>

              {/* PASSWORD */}

              <View style={styles.inputWrapper}>
                <Text style={styles.inputIcon}>
                  ▣
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor="#7C8BA6"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  editable={!loading}
                />

                <Text style={styles.eyeIcon}>
                  ◉
                </Text>
              </View>

              {/* ERROR */}

              {error ? (
                <Text style={styles.errorText}>
                  {error}
                </Text>
              ) : null}

              {/* LOGIN BUTTON */}

              <Pressable
                onPress={handleLogin}
                disabled={loading}
                style={({ pressed }) => [
                  styles.gradientWrapper,
                  pressed && styles.gradientPressed,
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
                  style={styles.gradientButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>
                      Log In
                    </Text>
                  )}
                </LinearGradient>
              </Pressable>

              {/* SIGN UP */}

              <View style={styles.loginRow}>
                <Text style={styles.loginText}>
                  Don't have an account?
                </Text>

                <Pressable
                  onPress={() =>
                    router.replace("/signup")
                  }
                >
                  <Text style={styles.loginLink}>
                    Sign Up
                  </Text>
                </Pressable>
              </View>

              {/* FOOTER */}

              <Text style={styles.footer}>
                🛡 Fast, simple & private messaging
              </Text>

              <View nativeID="clerk-captcha" />

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  flex: {
    flex: 1,
  },

  background: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 20,
    paddingHorizontal: 22,
  },

  container: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginBottom: 10,
    paddingVertical: 7,
    paddingRight: 10,
  },

  backIcon: {
    fontSize: 29,
    lineHeight: 23,
    color: "#172554",
    marginRight: 2,
  },

  backText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.55,
  },

  brandSection: {
    alignItems: "center",
    marginBottom: 10,
  },

  logo: {
    width: 66,
    height: 66,
    marginBottom: 2,
  },

  brandName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#102047",
    letterSpacing: -1,
  },

  brandPurple: {
    color: "#8B20F5",
  },

  title: {
    textAlign: "center",
    fontSize: 25,
    fontWeight: "800",
    color: "#102047",
    marginTop: 7,
    marginBottom: 5,
  },

  subtitle: {
    textAlign: "center",
    fontSize: 14,
    color: "#64748B",
    lineHeight: 21,
    paddingHorizontal: 25,
    marginBottom: 18,
  },

  socialButton: {
    height: 45,
    borderWidth: 1,
    borderColor: "#DCE3EF",
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.95)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,

    shadowColor: "#94A3B8",
    shadowOpacity: 0.05,
    shadowRadius: 7,
    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 1,
  },

  socialPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.8,
  },

  googleIcon: {
    fontSize: 20,
    fontWeight: "800",
    color: "#4285F4",
    marginRight: 11,
  },

  appleIcon: {
    fontSize: 22,
    color: "#111827",
    marginRight: 11,
  },

  socialText: {
    color: "#40516F",
    fontSize: 14,
    fontWeight: "600",
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 11,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#E3E8F0",
  },

  orText: {
    color: "#94A3B8",
    fontSize: 13,
    marginHorizontal: 12,
  },

  inputWrapper: {
    height: 48,
    borderWidth: 1,
    borderColor: "#DCE3EF",
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.96)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    marginBottom: 9,
  },

  inputIcon: {
    width: 22,
    marginRight: 8,
    fontSize: 18,
    color: "#7C8BA6",
    textAlign: "center",
  },

  input: {
    flex: 1,
    height: "100%",
    color: "#172554",
    fontSize: 14,
    fontWeight: "500",
  },

  eyeIcon: {
    fontSize: 17,
    color: "#7C8BA6",
    marginLeft: 5,
  },

  errorText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 10,
    marginTop: -2,
  },

  gradientWrapper: {
    borderRadius: 25,
    overflow: "hidden",
    marginTop: 3,

    shadowColor: "#6D28D9",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },

    elevation: 5,
  },

  gradientPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },

  gradientButton: {
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 14,
    gap: 4,
    flexWrap: "wrap",
  },

  loginText: {
    color: "#7A879E",
    fontSize: 12,
  },

  loginLink: {
    color: "#7C20F3",
    fontSize: 12,
    fontWeight: "800",
  },

  footer: {
    textAlign: "center",
    color: "#8190A8",
    fontSize: 11,
    marginTop: 22,
  },

  blobTopRight: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 70,
    right: -55,
    top: -35,
    backgroundColor: "#F1F5FF",
    opacity: 0.8,
  },

  blobTopLeft: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 60,
    left: -60,
    top: 40,
    backgroundColor: "#F3E8FF",
    opacity: 0.55,
  },

  blobBottomLeft: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 90,
    left: -80,
    bottom: -85,
    backgroundColor: "#EEF2FF",
    opacity: 0.8,
  },

  blobBottomRight: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 70,
    right: -60,
    bottom: 20,
    backgroundColor: "#F3E8FF",
    opacity: 0.55,
  },

  lineOne: {
    position: "absolute",
    width: 170,
    height: 1,
    backgroundColor: "#D9C7FF",
    right: -45,
    top: 115,
    transform: [{ rotate: "-62deg" }],
    opacity: 0.55,
  },

  lineTwo: {
    position: "absolute",
    width: 140,
    height: 1,
    backgroundColor: "#C7D2FE",
    left: -50,
    bottom: 180,
    transform: [{ rotate: "-42deg" }],
    opacity: 0.55,
  },
});