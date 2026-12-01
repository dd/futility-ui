import { SIZE_CHOICES } from './constants.js';
import { isSelectValueEqual } from './optionList.js';

export const comboProps = {
	/** Загружает страницу по `(query, page, { signal })`. Возвращает `{ options, hasNext }` или `null`, чтобы скрыть список. Нумерация страниц начинается с 1. */
	requestHandler: { type: Function, required: true },
	/**
	 * Восстанавливает подписи выбранных опций. При одиночном выборе получает значение и возвращает опцию или `null`.
	 * При множественном получает массив значений без известных подписей и возвращает массив найденных опций.
	 * Второй аргумент в обоих случаях - `{ signal }`.
	 */
	requestCurrentHandler: Function,
	/** Альтернативный ID поля поиска. Если задан `id`, используется он. */
	filterInputID: String,
	/** ID поля поиска. Позволяет связать его с внешним `<label for>`. */
	id: String,
	/** Имя поля при отправке HTML-формы. */
	name: String,
	/** ID HTML-формы, с которой связано поле. */
	form: String,
	/** Требует выбрать опцию для отправки формы и скрывает кнопку очистки. */
	required: Boolean,
	/** Отключает поле и исключает его значение из отправки формы. */
	disabled: Boolean,
	/** Включает оформление поля с ошибкой. */
	error: Boolean,
	/** Подсказка в закрытом поле, пока ничего не выбрано. */
	placeholderLabel: { type: String, default: 'Select…' },
	/** Подсказка в пустом поле поиска при открытии списка. */
	placeholderFilter: { type: String, default: 'Search…' },
	/** Размер поля. */
	size: { type: String, default: 'm', validator: value => SIZE_CHOICES.includes(value) },
	/** Переопределяет тексты интерфейса. Поддерживаются `noOptions`, `loading`, `requestError`, `retry`, `loadMore`, `clearButtonAriaLabel` и `clearButtonTitle`. */
	texts: { type: Object, default: () => ({}) },
	/** Дополнительные CSS-классы выпадающей панели. */
	dropdownClass: [String, Array, Object],
	/** CSS-селектор или DOM-элемент для монтирования панели. По умолчанию `body`. */
	teleportTo: { type: [String, Object], default: 'body' },
	/** Функция сравнения значений. Используется при определении выбранной строки и объединении страниц. */
	isValueEqual: { type: Function, default: isSelectValueEqual },
	/** Преобразует выбранное значение в строку для HTML-формы. Объекты по умолчанию отправляются как JSON. */
	serializeValue: {
		type: Function,
		default: value => typeof value === 'object' ? JSON.stringify(value) : String(value),
	},
};
