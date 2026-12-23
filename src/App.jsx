import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from '@components/Header.jsx';
import Footer from '@components/Footer.jsx';
import Home from '@pages/Home.jsx';
import Episodes from '@pages/Episodes.jsx';
import Season from '@pages/Season.jsx';
import Watch from '@pages/Watch.jsx';
import Wesen from '@pages/Wesen.jsx';
import WesenDetail from '@pages/WesenDetail.jsx';
import Cast from '@pages/Cast.jsx';
import CastDetail from '@pages/CastDetail.jsx';
import Galeria from '@pages/Galeria.jsx';
import NotFound from '@pages/NotFound.jsx';

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [pathname]);
    return null;
}

export default function App() {
    return (
        <>
            <a className="skip-link" href="#contenido">Saltar al contenido</a>
            <Header />
            <main id="contenido">
                <ScrollToTop />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/episodios" element={<Episodes />} />
                    <Route path="/episodios/temporada/:seasonNumber" element={<Season />} />
                    <Route path="/ver/:seasonNumber/:episodeNumber" element={<Watch />} />
                    <Route path="/wesen" element={<Wesen />} />
                    <Route path="/wesen/:slug" element={<WesenDetail />} />
                    <Route path="/galeria" element={<Galeria />} />
                    <Route path="/elenco" element={<Cast />} />
                    <Route path="/elenco/:idSlug" element={<CastDetail />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>
            <Footer />
        </>
    );
}
