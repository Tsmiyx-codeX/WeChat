import { useSignUp, useSSO } from "@clerk/expo";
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

export default function SignUpScreen() {
  const router = useRouter();

  const { signUp } = useSignUp();

  // Web Google OAuth
  const { startSSOFlow } = useSSO();

  // Android / iOS Native Google Sign-In
  const { startGoogleAuthenticationFlow } =
    useSignInWithGoogle();

  // =========================
  // FORM STATE
  // =========================

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const [pendingVerification, setPendingVerification] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // CREATE ACCOUNT
  // =========================

  const handleSignUp = async () => {
    setError("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!password) {
      setError("Please enter a password.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const nameParts = name.trim().split(" ");

      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ");

      const result = await signUp.password({
        emailAddress: email.trim(),
        password,
        firstName,
        ...(lastName ? { lastName } : {}),
      });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      // Send verification code
      const verification =
        await signUp.verifications.sendEmailCode();

      if (verification.error) {
        setError(verification.error.message);
        return;
      }

      setPendingVerification(true);
    } catch (err: any) {
      console.log("SIGN UP ERROR:", err);

      setError(
        err?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // VERIFY EMAIL
  // =========================

  const handleVerify = async () => {
    setError("");

    if (!code.trim()) {
      setError("Please enter the verification code.");
      return;
    }

    try {
      setLoading(true);

      const result =
        await signUp.verifications.verifyEmailCode({
          code: code.trim(),
        });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: () => {
            router.replace("/onboarding");
          },
        });
      }
    } catch (err: any) {
      console.log("VERIFY ERROR:", err);

      setError(
        err?.message ||
          "Invalid verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GOOGLE SIGN UP
  // =========================

  const handleGoogle = async () => {
    setError("");
    setLoading(true);

    try {
      // ==================================
      // ANDROID / IOS
      // ==================================

      if (
        Platform.OS === "android" ||
        Platform.OS === "ios"
      ) {
        const result =
          await startGoogleAuthenticationFlow();

        console.log(
          "NATIVE GOOGLE SESSION:",
          result.createdSessionId
        );

        if (
          result.createdSessionId &&
          result.setActive
        ) {
          await result.setActive({
            session: result.createdSessionId,
          });

          router.replace("/onboarding");
        }

        return;
      }

      // ==================================
      // WEB
      // ==================================

      const redirectUrl =
        AuthSession.makeRedirectUri();

      console.log(
        "WEB GOOGLE REDIRECT:",
        redirectUrl
      );

      const result = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl,
      });

      console.log(
        "WEB GOOGLE RESULT:",
        result
      );

      if (result.createdSessionId) {
        if (result.setActive) {
          await result.setActive({
            session: result.createdSessionId,
          });

          router.replace("/onboarding");
        }

        return;
      }

      // Clerk may require additional steps
      if (result.signUp) {
        console.log(
          "Google Sign-Up requires additional steps"
        );
      }

      if (result.signIn) {
        console.log(
          "Google Sign-In requires additional steps"
        );
      }
    } catch (err: any) {
      console.log(
        "GOOGLE ERROR:",
        JSON.stringify(err, null, 2)
      );

      // User cancelled Google picker
      if (
        err?.code === "SIGN_IN_CANCELLED" ||
        err?.code === "-5"
      ) {
        return;
      }

      setError(
        err?.message ||
          "Google sign up failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // APPLE
  // =========================

  const handleApple = async () => {
    setError("");
    setLoading(true);

    try {
      Alert.alert(
        "Apple Sign-In",
        "Apple Sign-In setup will be configured separately."
      );
    } catch (err: any) {
      console.log("APPLE ERROR:", err);

      setError(
        err?.message ||
          "Apple sign up failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // UI
  // =========================

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background}>

        {/* =========================
            BACKGROUND DECORATIONS
        ========================= */}

        <View style={styles.blobTopRight} />
        <View style={styles.blobTopLeft} />
        <View style={styles.blobBottomLeft} />
        <View style={styles.blobBottomRight} />

        <View style={styles.lineOne} />
        <View style={styles.lineTwo} />

        {/* =========================
            BACK BUTTON
            MOVED DOWN
        ========================= */}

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

        {/* =========================
            KEYBOARD HANDLING
        ========================= */}

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >

          <ScrollView
            contentContainerStyle={
              styles.scrollContent
            }
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >

            <View style={styles.container}>

              {/* =========================
                  LOGO + BRAND
              ========================= */}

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

              {/* =========================
                  TITLE
              ========================= */}

              <Text style={styles.title}>
                {pendingVerification
                  ? "Verify Your Email"
                  : "Create Your Account"}
              </Text>

              <Text style={styles.subtitle}>
                {pendingVerification
                  ? `Enter the code we sent to ${email}`
                  : "Join We Chat and be part of a bigger community"}
              </Text>

              {/* =========================
                  NORMAL SIGN UP
              ========================= */}

              {!pendingVerification ? (
                <>

                  {/* GOOGLE */}

                  <Pressable
                    onPress={handleGoogle}
                    disabled={loading}
                    style={({ pressed }) => [
                      styles.socialButton,
                      pressed &&
                        styles.socialPressed,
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
                      pressed &&
                        styles.socialPressed,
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

                  {/* NAME */}

                  <View style={styles.inputWrapper}>

                    <Text style={styles.inputIcon}>
                      ♙
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="Name"
                      placeholderTextColor="#7C8BA6"
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                      editable={!loading}
                    />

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

                  {/* SIGN UP BUTTON */}

                  <Pressable
                    onPress={handleSignUp}
                    disabled={loading}
                    style={({ pressed }) => [
                      styles.gradientWrapper,
                      pressed &&
                        styles.gradientPressed,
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
                        <ActivityIndicator
                          color="#FFFFFF"
                        />
                      ) : (
                        <Text
                          style={styles.buttonText}
                        >
                          Sign Up
                        </Text>
                      )}

                    </LinearGradient>

                  </Pressable>

                  {/* LOGIN */}

                  <View style={styles.loginRow}>

                    <Text style={styles.loginText}>
                      Already have an account?
                    </Text>

                    <Pressable
                      onPress={() =>
                        router.replace("/login")
                      }
                    >
                      <Text style={styles.loginLink}>
                        Log In
                      </Text>
                    </Pressable>

                  </View>

                </>
              ) : (

                /* =========================
                   EMAIL VERIFICATION
                ========================= */

                <>

                  {/* CODE INPUT */}

                  <View style={styles.inputWrapper}>

                    <Text style={styles.inputIcon}>
                      #
                    </Text>

                    <TextInput
                      style={[
                        styles.input,
                        styles.codeInput,
                      ]}
                      placeholder="Enter verification code"
                      placeholderTextColor="#7C8BA6"
                      value={code}
                      onChangeText={setCode}
                      keyboardType="number-pad"
                      maxLength={6}
                      editable={!loading}
                    />

                  </View>

                  {/* ERROR */}

                  {error ? (
                    <Text style={styles.errorText}>
                      {error}
                    </Text>
                  ) : null}

                  {/* VERIFY BUTTON */}

                  <Pressable
                    onPress={handleVerify}
                    disabled={loading}
                    style={({ pressed }) => [
                      styles.gradientWrapper,
                      pressed &&
                        styles.gradientPressed,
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
                        <ActivityIndicator
                          color="#FFFFFF"
                        />
                      ) : (
                        <Text
                          style={styles.buttonText}
                        >
                          Verify Email
                        </Text>
                      )}

                    </LinearGradient>

                  </Pressable>

                  {/* CHANGE EMAIL */}

                  <Pressable
                    onPress={() => {
                      setPendingVerification(false);
                      setCode("");
                      setError("");
                    }}
                    style={styles.changeEmailButton}
                  >
                    <Text style={styles.loginLink}>
                      Change email
                    </Text>
                  </Pressable>

                </>
              )}

              {/* =========================
                  FOOTER
              ========================= */}

              <Text style={styles.footer}>
                🛡 Fast, simple & private messaging
              </Text>

              {/* Clerk CAPTCHA */}

              <View nativeID="clerk-captcha" />

            </View>

          </ScrollView>

        </KeyboardAvoidingView>

      </View>
    </SafeAreaView>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({

  // =========================
  // MAIN SCREEN
  // =========================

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

  // =========================
  // SCROLL
  // =========================

  scrollContent: {
    flexGrow: 1,

    justifyContent: "center",

    paddingHorizontal: 22,

    paddingTop: 72,
    paddingBottom: 35,
  },

  // =========================
  // CONTENT WIDTH
  // =========================

  container: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
  },

  // =========================
  // BACK BUTTON
  // =========================
  //
  // MOVED DOWN FROM TOP
  //

  backButton: {
    position: "absolute",

    top: 30,

    left: 22,

    zIndex: 20,

    flexDirection: "row",
    alignItems: "center",

    paddingVertical: 8,
    paddingHorizontal: 5,
    paddingRight: 12,
  },

  backIcon: {
    fontSize: 29,
    lineHeight: 23,

    color: "#172554",

    marginRight: 3,
  },

  backText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.55,
  },

  // =========================
  // BRAND
  // =========================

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

  // =========================
  // TITLE
  // =========================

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

  // =========================
  // SOCIAL BUTTONS
  // =========================

  socialButton: {
    height: 45,

    borderWidth: 1,
    borderColor: "#DCE3EF",

    borderRadius: 14,

    backgroundColor:
      "rgba(255,255,255,0.96)",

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
    transform: [
      {
        scale: 0.98,
      },
    ],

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

  // =========================
  // DIVIDER
  // =========================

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

  // =========================
  // INPUTS
  // =========================

  inputWrapper: {
    height: 48,

    borderWidth: 1,
    borderColor: "#DCE3EF",

    borderRadius: 13,

    backgroundColor:
      "rgba(255,255,255,0.97)",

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

  codeInput: {
    textAlign: "center",

    fontSize: 19,

    fontWeight: "700",

    letterSpacing: 4,
  },

  eyeIcon: {
    fontSize: 17,

    color: "#7C8BA6",

    marginLeft: 5,
  },

  // =========================
  // ERROR
  // =========================

  errorText: {
    color: "#DC2626",

    fontSize: 12,

    fontWeight: "500",

    marginBottom: 10,

    marginTop: -2,
  },

  // =========================
  // GRADIENT BUTTON
  // =========================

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
    transform: [
      {
        scale: 0.97,
      },
    ],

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

  // =========================
  // LOGIN LINK
  // =========================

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

  // =========================
  // CHANGE EMAIL
  // =========================

  changeEmailButton: {
    alignSelf: "center",

    marginTop: 15,

    padding: 7,
  },

  // =========================
  // FOOTER
  // =========================

  footer: {
    textAlign: "center",

    color: "#8190A8",

    fontSize: 11,

    marginTop: 22,
  },

  // =========================
  // BACKGROUND BLOBS
  // =========================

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

  // =========================
  // DECORATIVE LINES
  // =========================

  lineOne: {
    position: "absolute",

    width: 170,
    height: 1,

    backgroundColor: "#D9C7FF",

    right: -45,
    top: 115,

    transform: [
      {
        rotate: "-62deg",
      },
    ],

    opacity: 0.55,
  },

  lineTwo: {
    position: "absolute",

    width: 140,
    height: 1,

    backgroundColor: "#C7D2FE",

    left: -50,
    bottom: 180,

    transform: [
      {
        rotate: "-42deg",
      },
    ],

    opacity: 0.55,
  },
});