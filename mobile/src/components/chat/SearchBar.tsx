import { View, TextInput } from "react-native";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
};

export default function SearchBar({ value, onChangeText }: Props) {
  return (
    <View
      style={{
        backgroundColor: "#1E293B",
        borderRadius: 12,
        paddingHorizontal: 15,
        marginBottom: 15,
      }}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search users..."
        placeholderTextColor="#94A3B8"
        style={{
          color: "white",
          height: 48,
          fontSize: 15,
        }}
      />
    </View>
  );
}