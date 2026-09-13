import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSignInWithGoogle } from "@clerk/expo/google";

type Props = {
  mode?: "signin" | "signup";
};

export default function GoogleButton({
  mode = "signin",
}: Props) {
  const router = useRouter();

  const { startGoogleAuthenticationFlow } =
    useSignInWithGoogle();

  const [loading, setLoading] = useState(false);

  const handleGoogle = async () => {
    if (
      Platform.OS !== "android" &&
      Platform.OS !== "ios"
    ) {
      Alert.alert(
        "Google Sign-In",
        "Google Sign-In works inside the Android/iOS app."
      );
      return;
    }

    try {
      setLoading(true);

      const result =
        await startGoogleAuthenticationFlow();

      console.log(
        "GOOGLE SESSION:",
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
    } catch (error: any) {
      console.log(
        "GOOGLE SIGN-IN ERROR:",
        JSON.stringify(error, null, 2)
      );

      // User cancelled the Google account picker
      if (
        error?.code === "SIGN_IN_CANCELLED" ||
        error?.code === "-5"
      ) {
        return;
      }

      Alert.alert(
        "Google Sign-In Failed",
        error?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable
      onPress={handleGoogle}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        loading && styles.loading,
      ]}
    >
      {/* Google Logo */}
      <View style={styles.googleLogo}>
        <Text style={styles.googleText}>
          G
        </Text>
      </View>

      {/* Button Text */}
      <Text style={styles.buttonText}>
        {loading
          ? "Connecting..."
          : "Continue with Google"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    height: 54,
    borderRadius: 16,

    borderWidth: 1,
    borderColor: "#E4E4EA",

    backgroundColor: "#FFFFFF",

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: 12,
  },

  pressed: {
    opacity: 0.7,
    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  loading: {
    opacity: 0.6,
  },

  googleLogo: {
    width: 26,
    height: 26,

    alignItems: "center",
    justifyContent: "center",
  },

  googleText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#4285F4",
  },

  buttonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#222222",
  },
});