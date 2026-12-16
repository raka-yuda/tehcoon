export let language: "id" | "en" = "id";

export function t(text: string): string {
  return text;
}

export function people(count: number) {
  if (language === "id") return count + " orang";
  return count + (count === 1 ? " person" : " people");
}

// Save files contain the original Indonesian messages, including older reports.
export function advice(text: string) {
  if (language === "id") return text;
  const match = text.match(/^(\d+) (.+)$/);
  if (!match) return t(text);
  const [, count, message] = match;
  const reason = "orang batal karena ";
  if (message.startsWith(reason))
    return count + " left because " + t(message.slice(reason.length));
  if (message.startsWith("orang pergi"))
    return count + " left while tea was brewing. Brew earlier.";
  if (message.startsWith("porsi tersisa"))
    return "Tea left over: " + count + " cups. Brew less.";
  if (message.startsWith("takar es tersisa"))
    return "Ice left over: " + count + " scoops. Check your order.";
  return text;
}

export function orderError(message: string) {
  if (language === "id") return message;
  if (message.startsWith("Uang kurang "))
    return (
      "Short by " + message.slice("Uang kurang ".length).replaceAll(".", ",")
    );
  return message
    .split(", ")
    .map((part) => {
      const missing = part.match(/^(.+) kurang (\d+)$/);
      return missing ? t(missing[1]) + " short by " + missing[2] : t(part);
    })
    .join(", ");
}
