import UIConfirmDialog from '~/components/UI/ConfirmDialog.vue'

type TConfirmOptions = {
	title?: string
	message?: string
	confirmText?: string
	cancelText?: string
	danger?: boolean
}

export const useConfirm = () => {
	const dialogs = useAnDialogs()

	return (options: TConfirmOptions = {}): Promise<boolean> => new Promise(resolve => {
		let result = false

		const dialog = dialogs.open(
			UIConfirmDialog,
			{
				...options,
				confirm: () => {
					result = true
					dialogs.close(dialog)
				}
			},
			{ onClose: () => resolve(result) }
		)
	})
}