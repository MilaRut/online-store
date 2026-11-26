const priceFormatter = new Intl.NumberFormat('ru-RU');

function formatPrice(price: number): string {
  return `${priceFormatter.format(price)} ₽/кг`;
}
export { formatPrice };
