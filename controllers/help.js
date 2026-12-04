const express = require('express');
const authHelper = require('../helpers/authentication');
const api = require('../api');
const contactHelper = require('../helpers/contactHelper');

const router = express.Router();

// secure routes
router.use(authHelper.authChecker);

router.get('/articles', (req, res) => res.redirect('/help'));

router.get('/', (req, res) => res.redirect('/help'));

router.get('/contact', (req, res, next) => {
	res.render('help/contact', {
		title: res.$t('global.link.contact'),
		adminFormIsActive: true,
		helpOptions: contactHelper.getSortedHelpOtions(res),
	});
});

router.get('/confluence/:id', (req, res) => res.redirect(`/help/articles/${encodeURIComponent(req.params.id)}`));

router.get('/faq/documents', async (req, res, next) => {
	const documents = await api(req)
		.get('/help/documents/', { qs: { theme: res.locals.theme.name } })
		.catch(() => {
			req.session.notification = {
				type: 'danger',
				message: res.$t('help.text.noWelcomeDocuments'),
			};
			return res.redirect('/help');
		});

	return res.render('help/accordion-sections', {
		title: res.$t('help.headline.documentsToDownload'),
		breadcrumbs: [
			{
				title: res.$t('help.headline.helpSection'),
				url: '/help/articles',
				dataTestId: 'navigate-to-help-article-from-document',
			},
		],
		sections: documents,
	});
});

module.exports = router;
