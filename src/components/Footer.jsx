export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="container">
                <p className="footer-brand">GRIMM</p>
                <p>
                    Este producto utiliza la API de TMDB, pero no está avalado ni certificado por TMDB.
                    Datos e imágenes © TMDB. Proyecto de fans sin afiliación con NBC/Universal.
                </p>
                <p>
                    Imágenes e información del bestiario: <a href="https://grimm.fandom.com/wiki/Wesen" target="_blank" rel="noreferrer">Grimm Wiki en Fandom</a>, bajo licencia CC BY-SA.
                </p>
            </div>
        </footer>
    );
}
