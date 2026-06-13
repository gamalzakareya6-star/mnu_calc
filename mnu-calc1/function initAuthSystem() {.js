function initAuthSystem() {
            if (!isFirebaseConfigured) {
                courses = JSON.parse(localStorage.getItem('eduMetrics_courses')) || [];
                authScreen.classList.add('hidden');
                appMainContent.classList.remove('opacity-0');
                renderApp();
                return;
            }

            window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
                'size': 'invisible'
            });

            // التعامل مع إعادة توجيه جوجل بعد العودة للموقع
            auth.getRedirectResult().then((result) => {
                if (result.user) {
                    console.log("تم تسجيل الدخول بنجاح عبر جوجل");
                }
            }).catch((error) => {
                alert("خطأ أثناء تسجيل دخول جوجل: " + error.message);
            });

            auth.onAuthStateChanged(user => {
                if (user) {
                    currentUserRef = user;
                    userEmailBadge.innerText = user.email || user.phoneNumber || "مستخدم جوجل";
                    userInfo.classList.remove('hidden');
                    authScreen.classList.add('hidden');
                    appMainContent.classList.remove('opacity-0');
                    
                    db.collection('users').doc(user.uid).get().then(doc => {
                        courses = doc.exists ? (doc.data().courses || []) : [];
                        renderApp();
                    }).catch(err => {
                        // إذا لم تكن قاعدة البيانات مفعلة بعد، سيعمل التطبيق محلياً مؤقتاً
                        console.log("Firestore تعذر الاتصال، سيتم الحفظ محلياً:", err.message);
                        courses = JSON.parse(localStorage.getItem('eduMetrics_courses')) || [];
                        renderApp();
                    });
                } else {
                    currentUserRef = null;
                    userInfo.classList.add('hidden');
                    appMainContent.classList.add('opacity-0');
                    authScreen.classList.remove('hidden');
                }
            });
        }

        emailForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = authEmail.value.trim();
            const password = authPassword.value;

            if (isSignUpMode) {
                auth.createUserWithEmailAndPassword(email, password)
                    .then(() => alert("تم إنشاء الحساب بنجاح!"))
                    .catch(err => alert("خطأ في إنشاء الحساب: " + err.message));
            } else {
                auth.signInWithEmailAndPassword(email, password)
                    .catch(err => alert("خطأ في تسجيل الدخول: " + err.message));
            }
        });

        googleAuthBtn.addEventListener('click', () => {
            if (!isFirebaseConfigured) return;
            const provider = new firebase.auth.GoogleAuthProvider();
            // استخدام Redirect بدلاً من Popup لتفادي الحظر تماماً
            auth.signInWithRedirect(provider);
        });