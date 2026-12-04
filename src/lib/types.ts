export type SS<T> = React.Dispatch<React.SetStateAction<T>>;

export type Ref<T> = React.RefObject<T | null>;

export type LiProps = React.DetailedHTMLProps<
	React.ButtonHTMLAttributes<HTMLLIElement>,
	HTMLLIElement
>;
