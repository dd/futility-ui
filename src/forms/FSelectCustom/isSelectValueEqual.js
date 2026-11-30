/**
 * Value comparison compatible with Vue's native select v-model for ordinary
 * primitives, arrays, dates and data objects. Pass Object.is for strict identity.
 * Cyclic objects are not supported, just as with Vue's native comparison.
 */
export function isSelectValueEqual(a, b) {
	if (a === b) return true;
	if (a instanceof Date || b instanceof Date) {
		return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
	}
	if (typeof a === 'symbol' || typeof b === 'symbol') return false;
	if (Array.isArray(a) || Array.isArray(b)) {
		return Array.isArray(a) && Array.isArray(b)
			&& a.length === b.length
			&& a.every((value, index) => isSelectValueEqual(value, b[index]));
	}
	const aObject = a !== null && typeof a === 'object';
	const bObject = b !== null && typeof b === 'object';
	if (aObject || bObject) {
		if (!aObject || !bObject) return false;
		const keys = Object.keys(a);
		if (keys.length !== Object.keys(b).length) return false;
		if (!keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && isSelectValueEqual(a[key], b[key]))) return false;
	}
	return String(a) === String(b);
}
