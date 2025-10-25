import { View, Text, TextInput, TextInputProps } from "react-native";

type InputProps = TextInputProps & {
  label: string;
  error?: string;
};

export default function Input({ label, error, ...props }: InputProps) {
  return (
    <View className="mb-4">
      <Text className="text-gray-700 mb-2 font-medium">{label}</Text>
      <TextInput
        className={`border ${error ? "border-red-500" : "border-gray-300"} rounded-lg px-4 py-3 text-gray-900`}
        placeholderTextColor="#9CA3AF"
        {...props}
      />
      {error ? <Text className="text-red-500 text-sm mt-1">{error}</Text> : null}
    </View>
  );
}
