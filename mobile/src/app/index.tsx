import { View, Text, Pressable, StyleSheet } from "react-native";
import { useAuth, useClerk } from "@clerk/expo";
import { Redirect } from "expo-router";

export default function Index() {
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  if (isSignedIn) {
  return <Redirect href="/chat" />;
}

  return (
    <View style={styles.container}>
      <Text style={styles.title}>QuickChat</Text>

      <Text style={styles.subtitle}>
        Secure gateway
      </Text>

      <Text style={styles.description}>
        Connect with your conversations in a private and secure session.
      </Text>

      <Pressable
        style={styles.button}
        onPress={() => openSignIn({})}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>

      <Text style={styles.footer}>
        Protected session · TLS encryption
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },

  title: {
    color: "white",
    fontSize: 34,
    fontWeight: "bold",
    marginBottom: 10,
  },

  subtitle: {
    color: "#94A3B8",
    fontSize: 18,
    marginBottom: 12,
  },

  description: {
    color: "#CBD5E1",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 30,
    maxWidth: 320,
  },

  button: {
    backgroundColor: "#6366F1",
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 12,
  },

  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  success: {
    color: "#22C55E",
    fontSize: 20,
    marginBottom: 10,
  },

  footer: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 20,
  },
});