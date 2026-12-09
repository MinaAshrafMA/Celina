(function () {

    "use strict";


    // ==========================================
    // CONFIGURATION
    // ==========================================

    const WA = '201271353583';

    const INSTAPAY_NUMBER = '01271353583';

    const INSTAPAY_NAME = 'Madonna Ashraf';
    // Official InstaPay payment link

    const INSTAPAY_LINK =
        'https://ipn.eg/S/madonnaashraf98/instapay/9ESXZZ';


    const $ = function (id) {
        return document.getElementById(id);
    };

    const form = $('f');


    // ==========================================
    // INSTAPAY PAYMENT BUTTON
    // ==========================================

    const instapayButton = $('instapayLink');

    if (instapayButton) {

        instapayButton.href = INSTAPAY_LINK;

    }

    let text = '';


    // ==========================================
    // DATE OF BIRTH
    // ==========================================

    function parseBirthDate(value) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return null;
        }

        const parts = value.split('-').map(Number);

        const year = parts[0];
        const month = parts[1];
        const day = parts[2];

        if (year < 1 || year > 9999) {
            return null;
        }

        const date = new Date(0);

        date.setFullYear(year, month - 1, day);
        date.setHours(0, 0, 0, 0);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;

    }


    // ==========================================
    // AUTOMATIC AGE CALCULATION
    // ==========================================

    function calculateAge(dateOfBirth) {

        const birthDate = parseBirthDate(dateOfBirth);

        if (!birthDate) {
            return null;
        }

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        if (birthDate > today) {
            return null;
        }

        let age =
            today.getFullYear() -
            birthDate.getFullYear();

        const monthDifference =
            today.getMonth() -
            birthDate.getMonth();

        if (
            monthDifference < 0 ||
            (
                monthDifference === 0 &&
                today.getDate() < birthDate.getDate()
            )
        ) {

            age--;

        }

        return age;

    }


    // ==========================================
    // SET MAXIMUM BIRTH DATE
    // ==========================================

    const dobInput = $('dob');

    function setMaximumBirthDate() {

        const today = new Date();

        const localToday = [

            today.getFullYear(),

            String(
                today.getMonth() + 1
            ).padStart(2, '0'),

            String(
                today.getDate()
            ).padStart(2, '0')

        ].join('-');

        dobInput.max = localToday;

    }

    setMaximumBirthDate();


    // ==========================================
    // PHOTO UPLOAD AND PREVIEW
    // ==========================================

    $('photo').addEventListener('change', function (e) {

        const file =
            e.target.files &&
            e.target.files[0];

        const thumb = $('thumb');

        if (!file) {

            thumb.replaceChildren(
                document.createTextNode('🎁')
            );

            return;

        }

        if (!file.type.startsWith('image/')) {

            setErr(
                'photo',
                'Please select a valid image.'
            );

            thumb.replaceChildren(
                document.createTextNode('🎁')
            );

            return;

        }

        setErr('photo', '');

        const reader = new FileReader();

        reader.onload = function () {

            const image = document.createElement('img');

            image.alt = 'Your photo';

            image.src = reader.result;

            thumb.replaceChildren(image);

        };

        reader.readAsDataURL(file);

    });


    // ==========================================
    // FORM ERROR HANDLING
    // ==========================================

    function setErr(field, message) {

        const element = document.querySelector(
            '[data-for="' + field + '"]'
        );

        if (element) {

            element.textContent = message || '';

        }

    }


    // ==========================================
    // FORM VALIDATION AND SUBMISSION
    // ==========================================

    form.addEventListener('submit', function (e) {

        e.preventDefault();

        setMaximumBirthDate();

        const values = {

            name: $('name').value.trim(),

            phone: $('phone').value.trim(),

            dob: $('dob').value,

            color: $('color').value.trim(),

            food: $('food').value.trim()

        };

        const calculatedAge = calculateAge(values.dob);

        let valid = true;

        const fields = [

            'name',

            'phone',

            'dob',

            'color',

            'food'

        ];


        // ==========================================
        // VALIDATE FIELDS
        // ==========================================

        fields.forEach(function (field) {

            let message = '';

            if (!values[field]) {

                message = 'Please fill this in.';

            }

            else if (
                field === 'phone' &&
                values[field].replace(/\D/g, '').length < 10
            ) {

                message = 'Enter a valid phone number.';

            }

            else if (
                field === 'dob' &&
                (
                    calculatedAge === null ||
                    calculatedAge < 0 ||
                    calculatedAge > 99
                )
            ) {

                message =
                    'Please enter a valid date of birth.';

            }

            setErr(field, message);

            if (message) {

                valid = false;

            }

        });


        // ==========================================
        // PHOTO VALIDATION
        // ==========================================

        const photo = $('photo').files;

        const hasPhoto =
            photo &&
            photo.length > 0 &&
            photo[0].type.startsWith('image/');

        setErr(
            'photo',
            hasPhoto
                ? ''
                : 'Please choose a valid photo.'
        );

        if (!hasPhoto) {

            valid = false;

        }


        // ==========================================
        // STOP IF INVALID
        // ==========================================

        if (!valid) {

            const firstError = document.querySelector(
                '.err:not(:empty)'
            );

            if (firstError) {

                firstError.scrollIntoView({

                    block: 'center',

                    behavior: 'smooth'

                });

            }

            return;

        }


        // ==========================================
        // FORMAT DATE OF BIRTH
        // ==========================================

        const birthDate = parseBirthDate(values.dob);

        const formattedDOB = birthDate.toLocaleDateString(
            'en-GB',
            {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            }
        );


        // ==========================================
        // GENERATE APPLICATION DETAILS
        // ==========================================

        text =

            'Art Therapy Workshop Application\n\n' +

            'Name: ' + values.name + '\n' +

            'Phone: ' + values.phone + '\n' +

            'Date of Birth: ' + formattedDOB + '\n' +

            'Age: ' + calculatedAge + ' years\n' +

            'Favorite Color: ' + values.color + '\n' +

            'Favorite Food: ' + values.food + '\n\n' +

            'Photo: Please attach your photo\n\n' +

            'InstaPay Number: ' +
            INSTAPAY_NUMBER + '\n' +

            'InstaPay Recipient: ' +
            INSTAPAY_NAME + '\n\n' +

            'Payment Screenshot: Please attach your screenshot';


        // ==========================================
        // DISPLAY APPLICATION SUMMARY
        // ==========================================

        $('sum').textContent = text;


        // ==========================================
        // GENERATE WHATSAPP LINK
        // ==========================================

        const whatsappURL =

            'https://wa.me/' +

            WA +

            '?text=' +

            encodeURIComponent(text);

        $('wa').href = whatsappURL;


        // ==========================================
        // SHOW REVIEW SCREEN
        // ==========================================

        form.hidden = true;

        done.hidden = false;

        done.scrollIntoView({

            block: 'start',

            behavior: 'smooth'

        });

    });


    // ==========================================
    // EDIT APPLICATION
    // ==========================================

    $('back').addEventListener('click', function () {

        done.hidden = true;

        form.hidden = false;

        window.scrollTo({

            top: 0,

            behavior: 'smooth'

        });

    });


    // ==========================================
    // COPY APPLICATION DETAILS
    // ==========================================

    $('copy').addEventListener('click', async function () {

        const button = $('copy');

        try {

            await navigator.clipboard.writeText(text);

            button.textContent = 'Copied! ✅';

            setTimeout(function () {

                button.textContent = 'Copy My Details';

            }, 1800);

        }

        catch (error) {

            button.textContent =
                'Select the text above to copy';

        }

    });


    // ==========================================
    // COPY INSTAPAY NUMBER
    // ==========================================

    const copyPaymentButton = $('copyPayment');

    if (copyPaymentButton) {

        copyPaymentButton.addEventListener(
            'click',
            async function () {

                const paymentNumber =
                    $('ip').textContent.trim();

                const status = $('paymentStatus');

                try {

                    await navigator.clipboard.writeText(
                        paymentNumber
                    );

                    if (status) {

                        status.textContent =
                            'Payment number copied! 💜';

                    }

                    copyPaymentButton.textContent =
                        'Copied! ✅';

                    setTimeout(function () {

                        copyPaymentButton.textContent =
                            '📋 Copy Payment Number';

                    }, 2000);

                }

                catch (error) {

                    if (status) {

                        status.textContent =
                            'Please select and copy the payment number above.';

                    }

                }

            }
        );

    }

})();