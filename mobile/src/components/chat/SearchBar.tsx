import { View, TextInput } from "react-native";
import { useTheme } from "../../hooks/use-theme";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
};

export default function SearchBar({
  value,
  onChangeText,
}: Props) {
  const { themeMode } = useTheme();

  const isDark = themeMode === "dark";

  return (
    <View
      style={{
        backgroundColor: isDark ? "#000000" : "#FFFFFF",
        borderRadius: 12,
        paddingHorizontal: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: isDark ? "#1E293B" : "#E2E8F0",
      }}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search users..."
        placeholderTextColor={
          isDark ? "#94A3B8" : "#94A3B8"
        }
        style={{
          color: isDark ? "#FFFFFF" : "#111827",
          height: 48,
          fontSize: 15,
        }}
      />
    </View>
  );
}